package bench

import (
	"context"
	"testing"
	"time"
)

func TestOfflineBenchRunsAndSecondPassIsMostlyNotModified(t *testing.T) {
	results, err := Offline(context.Background(), Config{
		Server: ServerConfig{
			JobsPerBoard: 10, LatencyP50: time.Millisecond, LatencyP99: 5 * time.Millisecond,
			ErrorRate: 0, ThrottleRate: 0, Seed: 1,
		},
		Boards: 20, Concurrency: []int{1, 8}, HostRPS: 10_000, TempDir: t.TempDir(),
	})
	if err != nil {
		t.Fatal(err)
	}
	for _, r := range results {
		if r.JobsStored != 200 || r.FailedBoards != 0 || r.NotModifiedSecond != 1 || r.Requests != 40 {
			t.Fatalf("concurrency %d: %+v", r.Concurrency, r)
		}
	}
}
