// Package crawl claims due companies, fetches them concurrently and records results.
package crawl

import (
	"context"
	"errors"
	"log/slog"
	"net/url"
	"sync/atomic"
	"time"

	"github.com/oklog/ulid/v2"
	"github.com/wendoj/tadpole/services/crawler/internal/metrics"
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

// Hosts used for per-host rate limiting. Every board on an ATS shares a host.
var atsHosts = map[string]string{
	"greenhouse": "boards-api.greenhouse.io",
	"lever":      "api.lever.co",
	"ashby":      "api.ashbyhq.com",
}

type Crawler struct {
	Store       *store.Store
	Sources     source.Registry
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
}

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

	var notModified, failed atomic.Int32
	g, gctx := errgroup.WithContext(ctx)
	g.SetLimit(c.Concurrency)
	for _, co := range due {
		g.Go(func() error {
			status := c.crawlOne(gctx, runID, co)
			switch status {
			case source.StatusNotModified:
				notModified.Add(1)
			case source.StatusError, source.StatusNotFound:
				failed.Add(1)
			}
			return nil // one company failing never stops the run
		})
	}
	_ = g.Wait()

	sum := Summary{RunID: runID, Companies: int32(len(due)), NotModified: notModified.Load(), Errors: failed.Load()}
	// Use a fresh context so the run is recorded even during shutdown.
	finishCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer cancel()
	err = c.Store.FinishCrawlRun(finishCtx, db.FinishCrawlRunParams{
		ID: runID, Companies: sum.Companies, NotModified: sum.NotModified, Errors: sum.Errors,
	})
	c.Log.Info("crawl run finished", "run", runID, "trigger", trigger, "companies", sum.Companies,
		"not_modified", sum.NotModified, "errors", sum.Errors)
	return sum, err
}

func (c *Crawler) crawlOne(ctx context.Context, runID string, co db.ClaimDueCompaniesRow) source.Status {
	start := time.Now()
	status := source.StatusError
	var res source.Result
	var errText *string

	src, err := c.Sources.Get(co.AtsType)
	if err == nil {
		if host, ok := atsHosts[co.AtsType]; ok {
			err = c.Limiter.Wait(ctx, host)
		}
	}
	if err == nil {
		etag := ""
		if co.Etag != nil {
			etag = *co.Etag
		}
		res, err = src.Fetch(ctx, co.BoardSlug, etag)
		status = res.Status
	}
	if err != nil {
		status = source.StatusError
		msg := err.Error()
		errText = &msg
		if !errors.Is(err, source.ErrUnsupported) {
			c.Log.Warn("crawl failed", "company", co.ID, "ats", co.AtsType, "err", err)
		}
	}
	// TODO(M1): on StatusOK, upload res.Raw to R2, normalize res.Jobs, upsert and
	// enqueue job_enrich in one transaction.

	var httpStatus *int16
	if res.HTTPStatus != 0 {
		h := int16(res.HTTPStatus)
		httpStatus = &h
	}
	var newETag *string
	if res.ETag != "" {
		newETag = &res.ETag
	}
	recordCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer cancel()
	err = c.Store.InTx(recordCtx, func(q *db.Queries) error {
		if err := q.InsertCrawlResult(recordCtx, db.InsertCrawlResultParams{
			CrawlRunID: runID, CompanyID: co.ID, Status: string(status), HttpStatus: httpStatus,
			JobsSeen: int32(len(res.Jobs)), DurationMs: int32(time.Since(start).Milliseconds()), Error: errText,
		}); err != nil {
			return err
		}
		return q.FinishCompanyCrawl(recordCtx, db.FinishCompanyCrawlParams{ID: co.ID, Status: string(status), Etag: newETag})
	})
	if err != nil {
		c.Log.Error("record crawl result", "company", co.ID, "err", err)
	}
	c.Metrics.Requests.WithLabelValues(co.AtsType, string(status)).Inc()
	c.Metrics.CrawlDuration.WithLabelValues(co.AtsType).Observe(time.Since(start).Seconds())
	return status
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

// Host returns the hostname of a URL, for rate limiting custom career pages (M7).
func Host(raw string) string {
	u, err := url.Parse(raw)
	if err != nil {
		return ""
	}
	return u.Hostname()
}
