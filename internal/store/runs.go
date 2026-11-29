package store

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

type RunTotals struct {
	ID          string
	Companies   int
	NotModified int
	Errors      int
	JobsNew     int
	JobsUpdated int
	JobsClosed  int
}

type Run struct {
	RunTotals
	Trigger    string
	StartedAt  time.Time
	FinishedAt *time.Time
}

func (s *Store) CreateRun(ctx context.Context, id, trigger string) error {
	_, err := s.write.ExecContext(ctx, `INSERT INTO crawl_runs (id, trigger, started_at) VALUES (?, ?, ?)`,
		id, trigger, unixMilli(s.now()))
	return err
}

func (s *Store) FinishRun(ctx context.Context, t RunTotals) error {
	_, err := s.write.ExecContext(ctx, `UPDATE crawl_runs SET finished_at = ?, companies = ?, not_modified = ?,
			errors = ?, jobs_new = ?, jobs_updated = ?, jobs_closed = ?
		WHERE id = ?`,
		unixMilli(s.now()), t.Companies, t.NotModified, t.Errors, t.JobsNew, t.JobsUpdated, t.JobsClosed, t.ID)
	return err
}

func (s *Store) LastRun(ctx context.Context) (*Run, error) {
	var r Run
	var started int64
	var finished sql.NullInt64
	err := s.read.QueryRowContext(ctx, `SELECT id, trigger, started_at, finished_at, companies, not_modified, errors,
			jobs_new, jobs_updated, jobs_closed
		FROM crawl_runs ORDER BY started_at DESC LIMIT 1`).Scan(&r.ID, &r.Trigger, &started, &finished,
		&r.Companies, &r.NotModified, &r.Errors, &r.JobsNew, &r.JobsUpdated, &r.JobsClosed)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	r.StartedAt = time.UnixMilli(started).UTC()
	r.FinishedAt = timeFromMilli(finished)
	return &r, nil
}

type Counts struct {
	Companies        int
	EnabledCompanies int
	OpenJobs         int
	ClosedJobs       int
}

func (s *Store) Counts(ctx context.Context) (Counts, error) {
	var c Counts
	err := s.read.QueryRowContext(ctx, `SELECT
			(SELECT count(*) FROM companies),
			(SELECT count(*) FROM companies WHERE enabled = 1),
			(SELECT count(*) FROM jobs WHERE status = 'open' AND duplicate_of IS NULL),
			(SELECT count(*) FROM jobs WHERE status = 'closed')`).
		Scan(&c.Companies, &c.EnabledCompanies, &c.OpenJobs, &c.ClosedJobs)
	return c, err
}
