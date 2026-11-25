package blob

import (
	"bytes"
	"compress/gzip"
	"context"
	"io"
	"os"
	"path/filepath"
	"testing"
)

func TestFSPutAndGzip(t *testing.T) {
	dir := t.TempDir()
	s := FS{Root: dir}
	gz, err := Gzip([]byte(`{"jobs":[]}`))
	if err != nil {
		t.Fatal(err)
	}
	if err := s.Put(context.Background(), "raw/greenhouse/acme/2026-11-20/r1.json.gz", gz, "application/gzip"); err != nil {
		t.Fatal(err)
	}
	f, err := os.Open(filepath.Join(dir, "raw/greenhouse/acme/2026-11-20/r1.json.gz"))
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	zr, err := gzip.NewReader(f)
	if err != nil {
		t.Fatal(err)
	}
	got, _ := io.ReadAll(zr)
	if !bytes.Equal(got, []byte(`{"jobs":[]}`)) {
		t.Fatalf("round trip = %q", got)
	}
}

func TestRejectsUnsafeKeys(t *testing.T) {
	s := FS{Root: t.TempDir()}
	for _, k := range []string{"../x", "/abs", "a//b", "raw/../../x", ""} {
		if err := s.Put(context.Background(), k, nil, ""); err == nil {
			t.Errorf("%q: want error", k)
		}
	}
}

func TestFromEnvSharesWorkspaceRoot(t *testing.T) {
	s, err := FromEnv(func(k string) string { return map[string]string{"BLOB_DRIVER": "fs"}[k] })
	if err != nil {
		t.Fatal(err)
	}
	root := s.(FS).Root
	if _, err := os.Stat(filepath.Join(filepath.Dir(root), "pnpm-workspace.yaml")); err != nil {
		t.Fatalf("root %s is not at the workspace root", root)
	}
	if _, err := FromEnv(func(k string) string { return map[string]string{"BLOB_DRIVER": "r2"}[k] }); err == nil {
		t.Fatal("r2 without credentials must fail")
	}
}

func TestEndpointUsesJurisdiction(t *testing.T) {
	for j, want := range map[string]string{
		"":   "https://acct.r2.cloudflarestorage.com",
		"eu": "https://acct.eu.r2.cloudflarestorage.com",
	} {
		if got, err := Endpoint("acct", j); err != nil || got != want {
			t.Errorf("Endpoint(%q) = %q, %v; want %q", j, got, err, want)
		}
	}
	if _, err := Endpoint("acct", "EU "); err == nil {
		t.Error("unknown jurisdiction: want error")
	}
}
