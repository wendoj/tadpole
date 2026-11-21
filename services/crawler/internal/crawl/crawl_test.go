package crawl

import (
	"context"
	"io"
	"log/slog"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/wendoj/tadpole/services/crawler/internal/blob"
	"github.com/wendoj/tadpole/services/crawler/internal/metrics"
	"github.com/wendoj/tadpole/services/crawler/internal/ratelimit"
	"github.com/wendoj/tadpole/services/crawler/internal/source"
	"github.com/wendoj/tadpole/services/crawler/internal/store"
	"github.com/wendoj/tadpole/services/crawler/internal/store/db"
)

type okSource struct{}

func (okSource) Host() string { return "test.example" }

func (okSource) Fetch(context.Context, string, string) (source.Result, error) {
	return source.Result{Status: source.StatusNotModified, HTTPStatus: 304, ETag: `W/"abc"`}, nil
}

// Needs a migrated database: pnpm db:migrate:test. Skipped when TEST_DATABASE_URL is unset.
func openTestStore(t *testing.T) *store.Store {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	st, err := store.Open(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(st.Close)
	if ok, err := st.GraphileInstalled(ctx); err != nil || !ok {
		t.Skip("graphile_worker not installed; run pnpm db:migrate:test")
	}
	var exists bool
	if err := st.Pool.QueryRow(ctx, `SELECT to_regclass('public.companies') IS NOT NULL`).Scan(&exists); err != nil || !exists {
		t.Skip("schema not migrated; run pnpm db:migrate:test")
	}
	// The test database is disposable; CASCADE clears rows other test suites left behind.
	if _, err := st.Pool.Exec(ctx, `TRUNCATE companies, crawl_runs, jobs CASCADE; DELETE FROM graphile_worker._private_jobs`); err != nil {
		t.Fatal(err)
	}
	return st
}

func TestRunRecordsResultsAndLeases(t *testing.T) {
	st := openTestStore(t)
	ctx := context.Background()
	if _, err := st.Pool.Exec(ctx, `INSERT INTO companies (id, name, ats_type, board_slug) VALUES
		('gt-1','A','greenhouse','a'), ('gt-2','B','lever','b'), ('gt-3','C','workday','c')`); err != nil {
		t.Fatal(err)
	}
	c := &Crawler{
		Blobs:       blob.FS{Root: t.TempDir()},
		Policy:      store.EnrichPolicy{Countries: []string{"GB"}},
		Store:       st,
		Sources:     source.Registry{"greenhouse": okSource{}, "lever": okSource{}},
		Limiter:     ratelimit.New(100, 10),
		Concurrency: 4,
		Interval:    time.Hour,
		Log:         slog.New(slog.NewTextHandler(io.Discard, nil)),
		Metrics:     metrics.New(),
	}
	ids := []string{"gt-1", "gt-2", "gt-3"}
	sum, err := c.Run(ctx, "admin", ids)
	if err != nil {
		t.Fatal(err)
	}
	if sum.Companies != 3 || sum.NotModified != 2 || sum.Errors != 1 {
		t.Fatalf("summary = %+v", sum)
	}

	var leased, withETag int
	var workdayFailures int32
	if err := st.Pool.QueryRow(ctx, `SELECT
		count(*) FILTER (WHERE crawl_lease_until IS NOT NULL),
		count(*) FILTER (WHERE etag = 'W/"abc"'),
		max(consecutive_failures) FILTER (WHERE id = 'gt-3')
		FROM companies WHERE id LIKE 'gt-%'`).Scan(&leased, &withETag, &workdayFailures); err != nil {
		t.Fatal(err)
	}
	if leased != 0 || withETag != 2 || workdayFailures != 1 {
		t.Fatalf("leased=%d etag=%d workdayFailures=%d", leased, withETag, workdayFailures)
	}

	// A scheduled run right after skips everything: all were crawled under an hour ago.
	sum, err = c.Run(ctx, "schedule", nil)
	if err != nil || sum.Companies != 0 {
		t.Fatalf("second run: %+v %v", sum, err)
	}
}

func TestEnqueueEnrichUsesJobKey(t *testing.T) {
	st := openTestStore(t)
	ctx := context.Background()
	h := strings.Repeat("c", 64)
	for range 3 {
		if err := st.InTx(ctx, func(q *db.Queries) error {
			return q.EnqueueEnrich(ctx, db.EnqueueEnrichParams{JobID: "j-go", ContentHash: h})
		}); err != nil {
			t.Fatal(err)
		}
	}
	var n int
	var payload string
	if err := st.Pool.QueryRow(ctx, `SELECT count(*), max(j.payload::text)
		FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
		WHERE t.identifier = 'job_enrich' AND j.key = 'enrich:j-go'`).Scan(&n, &payload); err != nil {
		t.Fatal(err)
	}
	if n != 1 || !strings.Contains(payload, `"jobId" : "j-go"`) {
		t.Fatalf("n=%d payload=%s", n, payload)
	}
}
