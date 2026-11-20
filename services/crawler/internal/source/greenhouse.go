package source

import (
	"context"
	"fmt"
)

// Greenhouse reads boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true.
// Implemented in M1.
type Greenhouse struct{ BaseURL string }

func (g Greenhouse) Fetch(ctx context.Context, slug, etag string) (Result, error) {
	return Result{Status: StatusError}, fmt.Errorf("greenhouse %s: %w", slug, ErrUnsupported)
}
