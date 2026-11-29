package main

import (
	"context"
	"encoding/json"
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"

	sdk "github.com/modelcontextprotocol/go-sdk/mcp"
)

func TestMCPOverStdioWithTheRealBinary(t *testing.T) {
	if testing.Short() {
		t.Skip("builds the binary")
	}
	dir := t.TempDir()
	bin := filepath.Join(dir, "tadpole")
	if out, err := exec.Command("go", "build", "-o", bin, ".").CombinedOutput(); err != nil {
		t.Fatalf("build: %v\n%s", err, out)
	}
	home := filepath.Join(dir, "home")
	cmd := exec.Command(bin, "mcp")
	cmd.Env = append(os.Environ(), "TADPOLE_HOME="+home)
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	session, err := sdk.NewClient(&sdk.Implementation{Name: "e2e"}, nil).Connect(ctx, &sdk.CommandTransport{Command: cmd}, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer session.Close()

	tools, err := session.ListTools(ctx, nil)
	if err != nil {
		t.Fatal(err)
	}
	names := map[string]bool{}
	for _, tool := range tools.Tools {
		names[tool.Name] = true
	}
	for _, want := range []string{"search_jobs", "get_job", "list_companies", "add_company", "crawl", "crawl_status", "get_profile", "set_profile"} {
		if !names[want] {
			t.Errorf("tool %s missing", want)
		}
	}

	res, err := session.CallTool(ctx, &sdk.CallToolParams{Name: "list_companies"})
	if err != nil || res.IsError {
		t.Fatalf("list_companies: %v %+v", err, res)
	}
	var companies struct{ Companies []json.RawMessage }
	b, _ := json.Marshal(res.StructuredContent)
	if err := json.Unmarshal(b, &companies); err != nil || len(companies.Companies) < 50 {
		t.Fatalf("expected the community seeds, got %d (%v)", len(companies.Companies), err)
	}

	res, err = session.CallTool(ctx, &sdk.CallToolParams{Name: "crawl", Arguments: map[string]any{"companyIds": []string{"no-such-employer"}}})
	if err != nil || res.IsError {
		t.Fatalf("crawl: %v %+v", err, res)
	}
	var started struct{ RunID string }
	b, _ = json.Marshal(res.StructuredContent)
	_ = json.Unmarshal(b, &started)
	logPath := filepath.Join(home, "logs", "crawl-"+started.RunID+".log")
	deadline := time.Now().Add(10 * time.Second)
	for {
		if out, _ := os.ReadFile(logPath); len(out) > 0 {
			break
		}
		if time.Now().After(deadline) {
			t.Fatalf("the detached crawl never wrote %s", logPath)
		}
		time.Sleep(50 * time.Millisecond)
	}
}
