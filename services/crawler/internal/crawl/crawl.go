// Package crawl claims due companies, fetches them concurrently and records results.
package crawl

import (
	"context"
	"errors"
	"log/slog"
	"sync/atomic"
	"time"

	"github.com/oklog/ulid/v2"
	"github.com/wendoj/tadpole/services/crawler/internal/blob"
	"github.com/wendoj/tadpole/services/crawler/internal/metrics"
	"github.com/wendoj/tadpole/services/crawler/internal/normalize"
	"github.com/wendoj/tadpole/services/crawler/internal/ratelimit"
	"github.com/wendoj/tadpole/services/crawler/internal/source"
	"github.com/wendoj/tadpole/services/crawler/internal/store"
	"github.com/wendoj/tadpole/services/crawler/internal/store/db"
	"golang.org/x/sync/errgroup"
)

const (
	leaseDuration = 10 * time.Minute
	maxPerRun     = 10_000
)

type Crawler struct {
	Store       *store.Store
	Sources     source.Registry
	Blobs       blob.Store
	Policy      store.EnrichPolicy
	Limiter     *ratelimit.HostLimiter
	Concurrency int
	Interval    time.Duration
	Log         *slog.Logger
	Metrics     *metrics.Metrics
}

type Summary struct {
	RunID       string `json:"runId"`
	Companies   int32  `json:"companies"`
	NotModified int32  `json:"notModified"`
	Errors      int32  `json:"errors"`
	JobsNew     int32  `json:"jobsNew"`
	JobsUpdated int32  `json:"jobsUpdated"`
	JobsClosed  int32  `json:"jobsClosed"`
	Enqueued    int32  `json:"enqueued"`
}

type counters struct{ notModified, failed, jobsNew, jobsUpdated, jobsClosed, enqueued atomic.Int32 }

// Run crawls due companies once. onlyIDs restricts the run (admin trigger) and
// also bypasses the interval check so a manual crawl always runs.
func (c *Crawler) Run(ctx context.Context, trigger string, onlyIDs []string) (Summary, error) {
	runID := ulid.Make().String()
	if err := c.Store.CreateCrawlRun(ctx, db.CreateCrawlRunParams{ID: runID, Trigger: trigger}); err != nil {
		return Summary{}, err
	}
	minAge := c.Interval
	if len(onlyIDs) > 0 {
		minAge = 0
	}
	if onlyIDs == nil {
		onlyIDs = []string{}
	}
	due, err := c.Store.ClaimDueCompanies(ctx, db.ClaimDueCompaniesParams{
		LeaseSeconds:  leaseDuration.Seconds(),
		MinAgeSeconds: minAge.Seconds(),
		OnlyIds:       onlyIDs,
		MaxCompanies:  maxPerRun,
	})
	if err != nil {
		return Summary{}, err
	}

	var n counters
	g, gctx := errgroup.WithContext(ctx)
	g.SetLimit(c.Concurrency)
	for _, co := range due {
		g.Go(func() error {
			c.crawlOne(gctx, runID, co, &n)
			return nil // one company failing never stops the run
		})
	}
	_ = g.Wait()

	sum := Summary{
		RunID: runID, Companies: int32(len(due)), NotModified: n.notModified.Load(), Errors: n.failed.Load(),
		JobsNew: n.jobsNew.Load(), JobsUpdated: n.jobsUpdated.Load(), JobsClosed: n.jobsClosed.Load(),
		Enqueued: n.enqueued.Load(),
	}
	finishCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer cancel()
	err = c.Store.FinishCrawlRun(finishCtx, db.FinishCrawlRunParams{
		ID: runID, Companies: sum.Companies, NotModified: sum.NotModified, Errors: sum.Errors,
		JobsNew: sum.JobsNew, JobsUpdated: sum.JobsUpdated, JobsClosed: sum.JobsClosed,
	})
	c.Log.Info("crawl run finished", "run", runID, "trigger", trigger, "companies", sum.Companies,
		"not_modified", sum.NotModified, "errors", sum.Errors, "jobs_new", sum.JobsNew,
		"jobs_updated", sum.JobsUpdated, "jobs_closed", sum.JobsClosed, "enqueued", sum.Enqueued)
	return sum, err
}

func (c *Crawler) crawlOne(ctx context.Context, runID string, co db.ClaimDueCompaniesRow, n *counters) {
	start := time.Now()
	res, err := c.fetch(ctx, co)
	out := store.CrawlOutcome{RunID: runID, CompanyID: co.ID, Status: string(res.Status)}

	if err == nil && res.Status == source.StatusOK {
		key := "raw/" + co.AtsType + "/" + co.BoardSlug + "/" + start.UTC().Format("2006-01-02") + "/" + runID + ".json.gz"
		err = c.storeRaw(ctx, key, res.Raw)
		if err == nil {
			out.RawBlobKey = &key
			out.Seen, out.Jobs = c.normalizeAll(co, res.Jobs, start)
		}
	}
	if err != nil {
		out.Status = string(source.StatusError)
		msg := err.Error()
		out.Error = &msg
		if !errors.Is(err, source.ErrUnsupported) {
			c.Log.Warn("crawl failed", "company", co.ID, "ats", co.AtsType, "err", err)
		}
	}
	if res.HTTPStatus != 0 {
		h := int16(res.HTTPStatus)
		out.HTTPStatus = &h
	}
	if res.ETag != "" && out.Status != string(source.StatusError) {
		out.ETag = &res.ETag
	}
	out.DurationMs = int32(time.Since(start).Milliseconds())

	// The row writes must finish even if the run is being cancelled, or the company's lease is left behind.
	recordCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 30*time.Second)
	defer cancel()
	stats, err := c.Store.RecordCrawl(recordCtx, out, c.Policy)
	if err != nil {
		c.Log.Error("record crawl result", "company", co.ID, "err", err)
		out.Status = string(source.StatusError)
	}

	switch source.Status(out.Status) {
	case source.StatusNotModified:
		n.notModified.Add(1)
	case source.StatusError, source.StatusNotFound:
		n.failed.Add(1)
	}
	n.jobsNew.Add(int32(stats.New))
	n.jobsUpdated.Add(int32(stats.Updated))
	n.jobsClosed.Add(int32(stats.Closed))
	n.enqueued.Add(int32(stats.Enqueued))
	c.Metrics.Requests.WithLabelValues(co.AtsType, out.Status).Inc()
	c.Metrics.CrawlDuration.WithLabelValues(co.AtsType).Observe(time.Since(start).Seconds())
	c.Metrics.JobsUpserted.WithLabelValues("new").Add(float64(stats.New))
	c.Metrics.JobsUpserted.WithLabelValues("updated").Add(float64(stats.Updated))
}

func (c *Crawler) fetch(ctx context.Context, co db.ClaimDueCompaniesRow) (source.Result, error) {
	src, err := c.Sources.Get(co.AtsType)
	if err != nil {
		return source.Result{Status: source.StatusError}, err
	}
	if err := c.Limiter.Wait(ctx, src.Host()); err != nil {
		return source.Result{Status: source.StatusError}, err
	}
	etag := ""
	if co.Etag != nil {
		etag = *co.Etag
	}
	return src.Fetch(ctx, co.BoardSlug, etag)
}

func (c *Crawler) storeRaw(ctx context.Context, key string, raw []byte) error {
	gz, err := blob.Gzip(raw)
	if err != nil {
		return err
	}
	return c.Blobs.Put(ctx, key, gz, "application/gzip")
}

func (c *Crawler) normalizeAll(co db.ClaimDueCompaniesRow, raws []source.RawJob, now time.Time) ([]string, []normalize.Job) {
	seen := make([]string, 0, len(raws))
	jobs := make([]normalize.Job, 0, len(raws))
	dupIDs := map[string]bool{}
	for _, r := range raws {
		if r.ExternalID == "" || dupIDs[r.ExternalID] {
			continue
		}
		dupIDs[r.ExternalID] = true
		seen = append(seen, r.ExternalID)
		j, err := normalize.Normalize(co.ID, r, now)
		if err != nil {
			c.Log.Warn("skipping posting", "company", co.ID, "external_id", r.ExternalID, "err", err)
			continue
		}
		if len(j.CountryCodes) == 0 {
			c.Metrics.JobsUnlocated.Inc()
		}
		jobs = append(jobs, j)
	}
	return seen, jobs
}

// Loop runs a crawl every Interval until ctx is cancelled.
func (c *Crawler) Loop(ctx context.Context) {
	t := time.NewTicker(c.Interval)
	defer t.Stop()
	for {
		if _, err := c.Run(ctx, "schedule", nil); err != nil && ctx.Err() == nil {
			c.Log.Error("scheduled crawl", "err", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-t.C:
		}
	}
}
