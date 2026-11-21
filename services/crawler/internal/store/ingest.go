package store

import (
	"context"
	"slices"

	"github.com/oklog/ulid/v2"
	"github.com/wendoj/tadpole/services/crawler/internal/normalize"
	"github.com/wendoj/tadpole/services/crawler/internal/store/db"
)

// A job closes after this many crawls in a row without appearing on its board.
const closeAfterMissedCrawls = 3

type CrawlOutcome struct {
	RunID      string
	CompanyID  string
	Status     string
	HTTPStatus *int16
	ETag       *string
	DurationMs int32
	Error      *string
	RawBlobKey *string
	// Seen lists every external id on the board, including postings that failed normalization,
	// so they are not counted as missing.
	Seen []string
	Jobs []normalize.Job
}

type IngestStats struct {
	New, Updated, Closed, Enqueued int
}

// EnrichPolicy decides which jobs are worth an LLM call (spec §5.2). Experienced-hire
// postings and countries outside the enabled regions are stored but never enriched.
type EnrichPolicy struct{ Countries []string }

func (p EnrichPolicy) eligible(ruleType string, countries []string) bool {
	if ruleType == "not_early_careers" {
		return false
	}
	for _, c := range countries {
		if slices.Contains(p.Countries, c) {
			return true
		}
	}
	return false
}

// RecordCrawl writes the crawl result, the company's crawl state and, for a successful
// fetch, every job change and follow-up task, in one transaction.
func (s *Store) RecordCrawl(ctx context.Context, o CrawlOutcome, policy EnrichPolicy) (IngestStats, error) {
	var stats IngestStats
	err := s.InTx(ctx, func(q *db.Queries) error {
		if err := q.InsertCrawlResult(ctx, db.InsertCrawlResultParams{
			CrawlRunID: o.RunID, CompanyID: o.CompanyID, Status: o.Status, HttpStatus: o.HTTPStatus,
			JobsSeen: int32(len(o.Seen)), DurationMs: o.DurationMs, Error: o.Error, RawBlobKey: o.RawBlobKey,
		}); err != nil {
			return err
		}
		if err := q.FinishCompanyCrawl(ctx, db.FinishCompanyCrawlParams{ID: o.CompanyID, Status: o.Status, Etag: o.ETag}); err != nil {
			return err
		}
		switch o.Status {
		case "not_modified":
			return q.TouchOpenJobs(ctx, o.CompanyID)
		case "ok":
			var err error
			stats, err = ingest(ctx, q, o, policy)
			return err
		}
		return nil
	})
	return stats, err
}

func ingest(ctx context.Context, q *db.Queries, o CrawlOutcome, policy EnrichPolicy) (IngestStats, error) {
	var stats IngestStats
	existing, err := q.ListCompanyJobs(ctx, o.CompanyID)
	if err != nil {
		return stats, err
	}
	prev := make(map[string]db.ListCompanyJobsRow, len(existing))
	for _, e := range existing {
		prev[e.ExternalID] = e
	}

	for _, j := range o.Jobs {
		old, seenBefore := prev[j.ExternalID]
		id := old.ID
		if !seenBefore {
			id = ulid.Make().String()
		}
		row, err := q.UpsertJob(ctx, upsertParams(id, o, j))
		if err != nil {
			return stats, err
		}
		changed := seenBefore && old.ContentHash != j.ContentHash
		reopened := seenBefore && old.Status == "closed"
		switch {
		case !seenBefore:
			stats.New++
		case changed:
			stats.Updated++
		}
		if seenBefore && !changed && !reopened {
			continue
		}

		canonical, err := q.FindCanonical(ctx, db.FindCanonicalParams{
			CompanyID: o.CompanyID, ID: row.ID, FirstSeenAt: row.FirstSeenAt, DedupKey: j.DedupKey,
			Title: j.Title, PlaceIds: j.PlaceIDs, Simhash: j.SimHash,
		})
		if err != nil {
			return stats, err
		}
		var dupOf *string
		if len(canonical) > 0 {
			dupOf = &canonical[0]
		}
		if dupOf != nil || old.DuplicateOf != nil {
			if err := q.SetDuplicateOf(ctx, db.SetDuplicateOfParams{ID: row.ID, DuplicateOf: dupOf}); err != nil {
				return stats, err
			}
		}
		if dupOf != nil {
			if err := q.DeleteEmbeddings(ctx, []string{row.ID}); err != nil {
				return stats, err
			}
			continue
		}
		embedded := old.EmbeddedHash
		if old.DuplicateOf != nil || reopened {
			embedded = nil
		}
		n, err := enqueue(ctx, q, policy, row.ID, j.RuleType, j.CountryCodes, j.ContentHash, old.EnrichedHash, embedded)
		if err != nil {
			return stats, err
		}
		stats.Enqueued += n
	}

	if err := q.MarkUnseen(ctx, db.MarkUnseenParams{CompanyID: o.CompanyID, Seen: o.Seen}); err != nil {
		return stats, err
	}
	closed, err := q.CloseMissing(ctx, db.CloseMissingParams{CompanyID: o.CompanyID, Threshold: closeAfterMissedCrawls})
	if err != nil {
		return stats, err
	}
	stats.Closed = len(closed)
	if len(closed) == 0 {
		return stats, nil
	}
	if err := q.DeleteEmbeddings(ctx, closed); err != nil {
		return stats, err
	}
	released, err := q.ReleaseDuplicates(ctx, closed)
	if err != nil {
		return stats, err
	}
	for _, r := range released {
		n, err := enqueue(ctx, q, policy, r.ID, r.RuleType, r.CountryCodes, r.ContentHash, r.EnrichedHash, nil)
		if err != nil {
			return stats, err
		}
		stats.Enqueued += n
	}
	return stats, nil
}

func enqueue(ctx context.Context, q *db.Queries, p EnrichPolicy, id, ruleType string, countries []string,
	contentHash string, enrichedHash, embeddedHash *string) (int, error) {
	if !p.eligible(ruleType, countries) {
		return 0, nil
	}
	if enrichedHash == nil || *enrichedHash != contentHash {
		return 1, q.EnqueueEnrich(ctx, db.EnqueueEnrichParams{JobID: id, ContentHash: contentHash})
	}
	if embeddedHash == nil || *embeddedHash != contentHash {
		return 1, q.EnqueueEmbed(ctx, db.EnqueueEmbedParams{JobID: id, ContentHash: contentHash})
	}
	return 0, nil
}

func upsertParams(id string, o CrawlOutcome, j normalize.Job) db.UpsertJobParams {
	p := db.UpsertJobParams{
		ID: id, CompanyID: o.CompanyID, ExternalID: j.ExternalID, Title: j.Title, DescriptionMd: j.DescriptionMD,
		ApplyUrl: j.ApplyURL, PlaceIds: nonNil(j.PlaceIDs), LocationsRaw: nonNil(j.LocationsRaw),
		CountryCodes: nonNil(j.CountryCodes), WorkMode: j.WorkMode, RuleType: j.RuleType,
		RuleTypeConfidence: j.RuleTypeConfidence, PostedAt: j.PostedAt, ClosesAt: j.ClosesAt, Rolling: j.Rolling,
		DedupKey: j.DedupKey, ContentHash: j.ContentHash, Simhash: j.SimHash,
	}
	if o.RawBlobKey != nil {
		p.RawBlobKey = *o.RawBlobKey
	}
	if s := j.Salary; s != nil {
		p.SalaryMinMinor, p.SalaryMaxMinor = &s.MinMinor, &s.MaxMinor
		p.SalaryCurrency, p.SalaryPeriod = &s.Currency, &s.Period
	}
	return p
}

func nonNil(s []string) []string {
	if s == nil {
		return []string{}
	}
	return s
}
