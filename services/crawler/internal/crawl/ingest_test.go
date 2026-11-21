package crawl

import (
	"context"
	"io"
	"log/slog"
	"path/filepath"
	"testing"
	"time"

	"github.com/wendoj/tadpole/services/crawler/internal/blob"
	"github.com/wendoj/tadpole/services/crawler/internal/metrics"
	"github.com/wendoj/tadpole/services/crawler/internal/ratelimit"
	"github.com/wendoj/tadpole/services/crawler/internal/source"
	"github.com/wendoj/tadpole/services/crawler/internal/store"
)

type scripted struct{ result source.Result }

func (s *scripted) Host() string { return "scripted.example" }
func (s *scripted) Fetch(context.Context, string, string) (source.Result, error) {
	return s.result, nil
}

func posting(id, title, loc, html string) source.RawJob {
	posted := time.Date(2026, 11, 1, 0, 0, 0, 0, time.UTC)
	return source.RawJob{ExternalID: id, Title: title, Locations: []string{loc},
		ApplyURL: "https://jobs.example/" + id, HTML: html, PostedAt: &posted}
}

var (
	ukIntern = posting("A", "Software Engineering Intern", "London", "<p>Join our London team for 10 weeks.</p>")
	ukSenior = posting("B", "Senior Backend Engineer", "London", "<p>Lead our payments platform.</p>")
	usIntern = posting("C", "Software Engineering Intern", "New York, NY", "<p>Join our New York team.</p>")
	ukRepost = posting("D", "Software Engineering Intern", "London", "<p>Join our London team for 10 weeks.</p>")
	sfIntern = posting("E", "Software Engineering Intern", "San Francisco, CA", "<p>Join our New York team.</p>")
	usEdited = posting("C", "Software Engineering Intern", "New York, NY", "<p>Join our New York team. Updated.</p>")
	okResult = func(jobs ...source.RawJob) source.Result {
		return source.Result{Status: source.StatusOK, HTTPStatus: 200, ETag: `"v"`, Raw: []byte(`{}`), Jobs: jobs}
	}
)

func TestIngestLifecycle(t *testing.T) {
	st := openTestStore(t)
	ctx := context.Background()
	if _, err := st.Pool.Exec(ctx, `INSERT INTO companies (id, name, ats_type, board_slug) VALUES ('gt-ing','Acme','greenhouse','acme')`); err != nil {
		t.Fatal(err)
	}
	src := &scripted{}
	blobDir := t.TempDir()
	c := &Crawler{
		Store: st, Sources: source.Registry{"greenhouse": src}, Blobs: blob.FS{Root: blobDir},
		Policy: store.EnrichPolicy{Countries: []string{"GB"}}, Limiter: ratelimit.New(1000, 100),
		Concurrency: 2, Interval: time.Hour, Log: slog.New(slog.NewTextHandler(io.Discard, nil)), Metrics: metrics.New(),
	}
	run := func(r source.Result) Summary {
		t.Helper()
		src.result = r
		sum, err := c.Run(ctx, "admin", []string{"gt-ing"})
		if err != nil {
			t.Fatal(err)
		}
		return sum
	}
	type jobState struct {
		status    string
		missed    int
		duplicate bool
	}
	state := func(ext string) jobState {
		t.Helper()
		var s jobState
		if err := st.Pool.QueryRow(ctx, `SELECT status, missed_crawls, duplicate_of IS NOT NULL FROM jobs
			WHERE company_id = 'gt-ing' AND external_id = $1`, ext).Scan(&s.status, &s.missed, &s.duplicate); err != nil {
			t.Fatalf("%s: %v", ext, err)
		}
		return s
	}
	pendingEnrich := func() map[string]bool {
		t.Helper()
		rows, err := st.Pool.Query(ctx, `SELECT j.external_id FROM graphile_worker._private_jobs g
			JOIN jobs j ON g.key = 'enrich:' || j.id`)
		if err != nil {
			t.Fatal(err)
		}
		out := map[string]bool{}
		for rows.Next() {
			var ext string
			_ = rows.Scan(&ext)
			out[ext] = true
		}
		return out
	}

	sum := run(okResult(ukIntern, ukSenior, usIntern, ukRepost, sfIntern))
	if sum.JobsNew != 5 || sum.Enqueued != 1 {
		t.Fatalf("run 1: %+v", sum)
	}
	if !state("D").duplicate || state("A").duplicate {
		t.Fatal("run 1: the repost D should be a duplicate of A")
	}
	if state("E").duplicate {
		t.Fatal("run 1: the same role in another city is not a duplicate")
	}
	if got := pendingEnrich(); len(got) != 1 || !got["A"] {
		t.Fatalf("run 1: only the UK early-careers original should be enriched, got %v", got)
	}
	matches, _ := filepath.Glob(filepath.Join(blobDir, "raw/greenhouse/acme/*/*.json.gz"))
	if len(matches) != 1 {
		t.Fatalf("raw payload not stored: %v", matches)
	}

	sum = run(okResult(usEdited, ukRepost))
	if sum.JobsUpdated != 1 || state("A").missed != 1 || state("B").missed != 1 {
		t.Fatalf("run 2: %+v A=%+v B=%+v", sum, state("A"), state("B"))
	}

	if _, err := st.Pool.Exec(ctx, `DELETE FROM graphile_worker._private_jobs`); err != nil {
		t.Fatal(err)
	}
	run(okResult(usEdited, ukRepost))
	sum = run(okResult(usEdited, ukRepost))
	if sum.JobsClosed != 3 || state("A").status != "closed" || state("B").status != "closed" {
		t.Fatalf("run 4: %+v", sum)
	}
	if state("D").duplicate {
		t.Fatal("run 4: D should be released when its canonical job closes")
	}
	if got := pendingEnrich(); len(got) != 1 || !got["D"] {
		t.Fatalf("run 4: released duplicate should be enriched, got %v", got)
	}

	run(okResult(ukIntern, usEdited, ukRepost))
	if a := state("A"); a.status != "open" || a.missed != 0 {
		t.Fatalf("run 5: A should reopen, got %+v", a)
	}

	var lastSeenBefore, lastSeenAfter time.Time
	_ = st.Pool.QueryRow(ctx, `SELECT max(last_seen_at) FROM jobs WHERE company_id='gt-ing'`).Scan(&lastSeenBefore)
	sum = run(source.Result{Status: source.StatusNotModified, HTTPStatus: 304, ETag: `"v"`})
	_ = st.Pool.QueryRow(ctx, `SELECT max(last_seen_at) FROM jobs WHERE company_id='gt-ing'`).Scan(&lastSeenAfter)
	if sum.NotModified != 1 || !lastSeenAfter.After(lastSeenBefore) || state("A").missed != 0 {
		t.Fatalf("304: %+v before=%v after=%v", sum, lastSeenBefore, lastSeenAfter)
	}
}
