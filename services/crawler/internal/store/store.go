// Package store wraps the sqlc queries with a pgx pool and transactions.
package store

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/wendoj/tadpole/services/crawler/internal/store/db"
)

type Store struct {
	Pool *pgxpool.Pool
	*db.Queries
}

func Open(ctx context.Context, url string) (*Store, error) {
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		return nil, err
	}
	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("ping postgres: %w", err)
	}
	return &Store{Pool: pool, Queries: db.New(pool)}, nil
}

func (s *Store) Close() { s.Pool.Close() }

// InTx runs fn in one transaction. Jobs and the tasks they enqueue are written
// together, so a job is never saved without its follow-up task (spec §5.2).
func (s *Store) InTx(ctx context.Context, fn func(q *db.Queries) error) error {
	return pgx.BeginTxFunc(ctx, s.Pool, pgx.TxOptions{}, func(tx pgx.Tx) error {
		return fn(s.WithTx(tx))
	})
}

// WaitForGraphile blocks until apps/worker has installed graphile_worker, since
// the crawler enqueues tasks through graphile_worker.add_job.
func (s *Store) WaitForGraphile(ctx context.Context, every time.Duration) error {
	for {
		ok, err := s.GraphileInstalled(ctx)
		if err != nil {
			return err
		}
		if ok {
			return nil
		}
		select {
		case <-ctx.Done():
			return errors.Join(errors.New("graphile_worker schema not installed; run pnpm db:migrate"), ctx.Err())
		case <-time.After(every):
		}
	}
}
