// Package fetch is the crawler's only HTTP client: one User-Agent, timeouts,
// conditional requests and a body size cap for every ATS.
package fetch

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"net/http"
	"time"
)

const (
	UserAgent    = "tadpole-bot/0.1 (+https://tadpole.work/bot)"
	maxBodyBytes = 64 << 20 // Lever boards for large employers reach ~6 MB.
)

type Response struct {
	Status int
	ETag   string
	Body   []byte
}

type Client struct {
	HTTP *http.Client
}

func New() *Client {
	return &Client{HTTP: &http.Client{Timeout: 60 * time.Second}}
}

// Get returns 304 responses with an empty body; callers treat them as unchanged.
func (c *Client) Get(ctx context.Context, url, etag string) (Response, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return Response{}, err
	}
	if etag != "" {
		req.Header.Set("If-None-Match", etag)
	}
	return c.do(req)
}

// PostJSON is for search APIs that take their query as a JSON body (Workday, spec §5.5). It never writes data.
func (c *Client) PostJSON(ctx context.Context, url string, body []byte) (Response, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return Response{}, err
	}
	req.Header.Set("Content-Type", "application/json")
	return c.do(req)
}

func (c *Client) do(req *http.Request) (Response, error) {
	req.Header.Set("User-Agent", UserAgent)
	req.Header.Set("Accept", "application/json")
	res, err := c.HTTP.Do(req)
	if err != nil {
		return Response{}, err
	}
	defer res.Body.Close()

	out := Response{Status: res.StatusCode, ETag: res.Header.Get("ETag")}
	if res.StatusCode != http.StatusOK {
		_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 64<<10))
		return out, nil
	}
	out.Body, err = io.ReadAll(io.LimitReader(res.Body, maxBodyBytes+1))
	if err != nil {
		return out, err
	}
	if len(out.Body) > maxBodyBytes {
		return out, fmt.Errorf("response from %s exceeds %d bytes", req.URL.Host, maxBodyBytes)
	}
	return out, nil
}
