package ratelimit

import (
	"context"
	"testing"
	"time"
)

func TestPerHostIsolation(t *testing.T) {
	h := New(1, 1) // 1 req/s, burst 1
	ctx := context.Background()
	if err := h.Wait(ctx, "a.example"); err != nil {
		t.Fatal(err)
	}
	// A different host has its own bucket, so this must not wait.
	start := time.Now()
	if err := h.Wait(ctx, "b.example"); err != nil {
		t.Fatal(err)
	}
	if d := time.Since(start); d > 50*time.Millisecond {
		t.Fatalf("second host waited %v", d)
	}
	// Same host again: the bucket is empty, so a short deadline must expire.
	short, cancel := context.WithTimeout(ctx, 100*time.Millisecond)
	defer cancel()
	if err := h.Wait(short, "a.example"); err == nil {
		t.Fatal("expected a.example to be rate limited")
	}
}
