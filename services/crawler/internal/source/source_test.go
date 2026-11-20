package source

import (
	"context"
	"errors"
	"testing"
)

func TestRegistry(t *testing.T) {
	r := Registry{"greenhouse": Greenhouse{}, "lever": Lever{}}
	if _, err := r.Get("greenhouse"); err != nil {
		t.Fatalf("greenhouse: %v", err)
	}
	if _, err := r.Get("workday"); !errors.Is(err, ErrUnsupported) {
		t.Fatalf("workday: want ErrUnsupported, got %v", err)
	}
}

func TestStubsReportUnsupported(t *testing.T) {
	for name, s := range map[string]Source{"greenhouse": Greenhouse{}, "lever": Lever{}} {
		res, err := s.Fetch(context.Background(), "acme", "")
		if !errors.Is(err, ErrUnsupported) || res.Status != StatusError {
			t.Errorf("%s: got status=%s err=%v", name, res.Status, err)
		}
	}
}
