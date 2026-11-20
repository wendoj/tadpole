package source

import (
	"context"
	"fmt"
)

// Lever reads api.lever.co/v0/postings/{slug}?mode=json. Implemented in M1.
type Lever struct{ BaseURL string }

func (l Lever) Fetch(ctx context.Context, slug, etag string) (Result, error) {
	return Result{Status: StatusError}, fmt.Errorf("lever %s: %w", slug, ErrUnsupported)
}
