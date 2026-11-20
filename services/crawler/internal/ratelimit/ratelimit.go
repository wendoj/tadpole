// Package ratelimit keeps one token bucket per host so the crawler never
// sends more than the configured rate to a single ATS.
package ratelimit

import (
	"context"
	"sync"

	"golang.org/x/time/rate"
)

type HostLimiter struct {
	mu    sync.Mutex
	rps   rate.Limit
	burst int
	hosts map[string]*rate.Limiter
}

func New(rps float64, burst int) *HostLimiter {
	return &HostLimiter{rps: rate.Limit(rps), burst: burst, hosts: map[string]*rate.Limiter{}}
}

// Wait blocks until a request to host is allowed or ctx is done.
func (h *HostLimiter) Wait(ctx context.Context, host string) error {
	return h.limiter(host).Wait(ctx)
}

func (h *HostLimiter) limiter(host string) *rate.Limiter {
	h.mu.Lock()
	defer h.mu.Unlock()
	l, ok := h.hosts[host]
	if !ok {
		l = rate.NewLimiter(h.rps, h.burst)
		h.hosts[host] = l
	}
	return l
}
