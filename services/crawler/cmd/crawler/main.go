// Command crawler is the tadpole ingestion daemon.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/wendoj/tadpole/services/crawler/internal/blob"
	"github.com/wendoj/tadpole/services/crawler/internal/config"
	"github.com/wendoj/tadpole/services/crawler/internal/crawl"
	"github.com/wendoj/tadpole/services/crawler/internal/fetch"
	"github.com/wendoj/tadpole/services/crawler/internal/metrics"
	"github.com/wendoj/tadpole/services/crawler/internal/normalize"
	"github.com/wendoj/tadpole/services/crawler/internal/ratelimit"
	"github.com/wendoj/tadpole/services/crawler/internal/server"
	"github.com/wendoj/tadpole/services/crawler/internal/source"
	"github.com/wendoj/tadpole/services/crawler/internal/store"
)

var version = "dev"

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(log); err != nil {
		log.Error("crawler stopped", "err", err)
		os.Exit(1)
	}
}

func run(log *slog.Logger) error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	st, err := store.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer st.Close()

	blobs, err := blob.FromEnv(os.Getenv)
	if err != nil {
		return err
	}

	m := metrics.New()
	limiter := ratelimit.New(cfg.HostRPS, 4)
	workdayBudget := ratelimit.New(cfg.WorkdayRPS, 1)
	workdayWait := func(ctx context.Context, host string) error {
		if err := workdayBudget.Wait(ctx, "myworkdayjobs.com"); err != nil {
			return err
		}
		return limiter.Wait(ctx, host)
	}
	c := &crawl.Crawler{
		Metrics:     m,
		Store:       st,
		Sources:     source.NewRegistry(fetch.New(), workdayWait, earlyCareersTitle),
		Blobs:       blobs,
		Policy:      store.EnrichPolicy{Countries: cfg.Regions},
		Limiter:     limiter,
		Concurrency: cfg.Concurrency,
		Interval:    cfg.Interval,
		Log:         log,
	}

	srv := &http.Server{
		Addr:              cfg.Addr,
		Handler:           (&server.Server{DB: st, Crawler: c, AdminToken: cfg.AdminToken, Version: version, Log: log, BaseCtx: ctx, Metrics: m.Registry}).Handler(),
		ReadHeaderTimeout: 5 * time.Second,
	}
	go func() {
		log.Info("listening", "addr", cfg.Addr, "version", version)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("http server", "err", err)
			stop()
		}
	}()

	if cfg.Enabled {
		if err := st.WaitForGraphile(ctx, 2*time.Second); err != nil {
			return err
		}
		go c.Loop(ctx)
	} else {
		log.Info("scheduled crawling disabled (CRAWL_ENABLED=false); admin crawls still work")
	}

	<-ctx.Done()
	log.Info("shutting down")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	return srv.Shutdown(shutdownCtx)
}

// earlyCareersTitle keeps Workday crawls inside the shared budget: big boards list thousands of
// postings, and only titles that already read as early careers get a detail request (spec §5.5).
func earlyCareersTitle(title string) bool {
	return normalize.Classify(title, "").Type != "not_early_careers"
}
