package mcp

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	sdk "github.com/modelcontextprotocol/go-sdk/mcp"
)

func TestHTTPHandlerRequiresTokenAndRejectsCrossOrigin(t *testing.T) {
	h := HTTPHandler(sdk.NewServer(&sdk.Implementation{Name: "t"}, nil), "secret")
	initialize := `{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"t","version":"1"}}}`
	send := func(auth, origin, host string) int {
		req := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:7778/", strings.NewReader(initialize))
		req.Host = host
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Accept", "application/json, text/event-stream")
		if auth != "" {
			req.Header.Set("Authorization", auth)
		}
		if origin != "" {
			req.Header.Set("Origin", origin)
			req.Header.Set("Sec-Fetch-Site", "cross-site")
		}
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, req)
		return rec.Code
	}
	if code := send("", "", "127.0.0.1:7778"); code != http.StatusUnauthorized {
		t.Fatalf("no token: %d", code)
	}
	if code := send("Bearer wrong", "", "127.0.0.1:7778"); code != http.StatusUnauthorized {
		t.Fatalf("wrong token: %d", code)
	}
	if code := send("Bearer secret", "https://evil.example", "127.0.0.1:7778"); code != http.StatusForbidden {
		t.Fatalf("cross-origin request: %d", code)
	}
	if code := send("Bearer secret", "", "127.0.0.1:7778"); code != http.StatusOK {
		t.Fatalf("valid request: %d", code)
	}
}
