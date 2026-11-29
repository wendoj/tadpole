package main

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/wendoj/tadpole/internal/config"
	"github.com/wendoj/tadpole/internal/crawl"
	"github.com/wendoj/tadpole/internal/metrics"
	"github.com/wendoj/tadpole/internal/server"
)

const shutdownGrace = 30 * time.Second

func runServe(ctx context.Context, e *env, args []string) error {
	fs := e.flags("serve", "")
	if _, err := parseInterleaved(fs, args); err != nil {
		return err
	}
	crawlCfg, err := config.LoadCrawl(e.getenv)
	if err != nil {
		return err
	}
	serveCfg, err := config.LoadServe(e.getenv)
	if err != nil {
		return err
	}
	st, err := e.openStore(ctx)
	if err != nil {
		return err
	}
	defer st.Close()
	if _, err := seedIfEmpty(ctx, st); err != nil {
		return err
	}

	log := e.logger(true)
	m := metrics.New()
	net := newNetwork(crawlCfg)
	c := &crawl.Crawler{
		Store: st, Sources: net.sources, Limiter: net.limiter, Breaker: net.breaker, Concurrency: crawlCfg.Concurrency,
		Interval: crawlCfg.Interval, Owner: leaseOwner(), Log: log, Metrics: m,
	}
	srv := &http.Server{
		Addr: serveCfg.Addr,
		Handler: (&server.Server{DB: st, Crawler: c, AdminToken: serveCfg.AdminToken, Version: version,
			Log: log, BaseCtx: ctx, Metrics: m.Registry}).Handler(),
		ReadHeaderTimeout: 5 * time.Second,
	}
	serveErr := make(chan error, 1)
	go func() {
		log.Info("listening", "addr", serveCfg.Addr, "version", version)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			serveErr <- err
		}
	}()
	if serveCfg.Scheduled {
		go c.Loop(ctx)
	}
	select {
	case <-ctx.Done():
	case err := <-serveErr:
		return err
	}
	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownGrace)
	defer cancel()
	return srv.Shutdown(shutdownCtx)
}
