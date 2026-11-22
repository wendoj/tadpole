// Package config reads crawler settings from the environment.
package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	DatabaseURL string
	Addr        string
	AdminToken  string
	Interval    time.Duration
	Concurrency int
	HostRPS     float64
	// WorkdayRPS caps requests across every Workday tenant, which rate-limit together by client.
	WorkdayRPS float64
	// Enabled turns the scheduled crawl loop on. Admin-triggered crawls work either way.
	Enabled bool
	// Regions limits LLM enrichment to jobs in these countries; every job is still stored.
	Regions []string
}

func Load() (Config, error) {
	c := Config{
		DatabaseURL: os.Getenv("DATABASE_URL"),
		Addr:        env("CRAWLER_ADDR", ":8081"),
		AdminToken:  os.Getenv("CRAWLER_ADMIN_TOKEN"),
	}
	var errs []error
	var err error
	if c.Interval, err = time.ParseDuration(env("CRAWL_INTERVAL", "3h")); err != nil {
		errs = append(errs, fmt.Errorf("CRAWL_INTERVAL: %w", err))
	}
	if c.Concurrency, err = strconv.Atoi(env("CRAWL_CONCURRENCY", "16")); err != nil || c.Concurrency < 1 {
		errs = append(errs, errors.New("CRAWL_CONCURRENCY must be a positive integer"))
	}
	if c.HostRPS, err = strconv.ParseFloat(env("CRAWL_HOST_RPS", "2"), 64); err != nil || c.HostRPS <= 0 {
		errs = append(errs, errors.New("CRAWL_HOST_RPS must be a positive number"))
	}
	if c.WorkdayRPS, err = strconv.ParseFloat(env("CRAWL_WORKDAY_RPS", "0.5"), 64); err != nil || c.WorkdayRPS <= 0 {
		errs = append(errs, errors.New("CRAWL_WORKDAY_RPS must be a positive number"))
	}
	if c.Enabled, err = strconv.ParseBool(env("CRAWL_ENABLED", "false")); err != nil {
		errs = append(errs, fmt.Errorf("CRAWL_ENABLED: %w", err))
	}
	for _, r := range strings.Split(env("ENABLED_REGIONS", "GB"), ",") {
		if r = strings.ToUpper(strings.TrimSpace(r)); r != "" {
			c.Regions = append(c.Regions, r)
		}
	}
	if c.DatabaseURL == "" {
		errs = append(errs, errors.New("DATABASE_URL is required"))
	}
	if len(c.AdminToken) < 16 {
		errs = append(errs, errors.New("CRAWLER_ADMIN_TOKEN must be at least 16 characters"))
	}
	return c, errors.Join(errs...)
}

func env(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}
