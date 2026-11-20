// Package source fetches job postings from applicant tracking systems.
package source

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
)

// Status mirrors the crawl_results.status constraint.
type Status string

const (
	StatusOK          Status = "ok"
	StatusNotModified Status = "not_modified"
	StatusNotFound    Status = "not_found"
	StatusError       Status = "error"
)

// RawJob is one posting as the ATS returned it. Body keeps the original JSON
// so normalization can be re-run from R2 without crawling again.
type RawJob struct {
	ExternalID string
	Title      string
	Locations  []string
	ApplyURL   string
	HTML       string
	PostedAt   string
	Body       json.RawMessage
}

type Result struct {
	Status     Status
	HTTPStatus int
	ETag       string
	Raw        []byte
	Jobs       []RawJob
}

// Source is implemented once per ATS.
type Source interface {
	Fetch(ctx context.Context, slug, etag string) (Result, error)
}

var ErrUnsupported = errors.New("ats not supported yet")

// Registry maps companies.ats_type values to sources.
type Registry map[string]Source

func (r Registry) Get(ats string) (Source, error) {
	s, ok := r[ats]
	if !ok {
		return nil, fmt.Errorf("%w: %s", ErrUnsupported, ats)
	}
	return s, nil
}
