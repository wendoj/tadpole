package apply

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"sync"
	"testing"
	"time"
)

const localForm = `<!doctype html><html><body>
<form id="application-form" method="post" action="/submit" enctype="multipart/form-data">
<label for="first_name">First name</label><input id="first_name" name="first_name">
<label for="why">Why us?</label><textarea id="why" name="why"></textarea>
<label for="auth">Authorised to work?</label><select id="auth" name="auth"><option value="">Choose</option><option value="y">Yes</option><option value="n">No</option></select>
<fieldset><legend>Sponsorship?</legend><label><input type="radio" name="sponsor" value="s1">Yes</label><label><input type="radio" name="sponsor" value="s2">No</label></fieldset>
<fieldset><legend>Languages</legend><label><input type="checkbox" name="langs" value="English">English</label><label><input type="checkbox" name="langs" value="French">French</label></fieldset>
<input type="file" id="resume" name="resume">
<button type="submit">Submit application</button>
</form></body></html>`

type formServer struct {
	mu       sync.Mutex
	received url.Values
	resume   string
}

func newFormServer(t *testing.T) (*httptest.Server, *formServer) {
	fs := &formServer{}
	mux := http.NewServeMux()
	mux.HandleFunc("/apply", func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte(localForm)) })
	mux.HandleFunc("/submit", func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseMultipartForm(1 << 20); err != nil {
			http.Error(w, err.Error(), 400)
			return
		}
		fs.mu.Lock()
		fs.received = r.MultipartForm.Value
		if files := r.MultipartForm.File["resume"]; len(files) == 1 {
			fs.resume = files[0].Filename
		}
		fs.mu.Unlock()
		http.Redirect(w, r, "/confirmation", http.StatusSeeOther)
	})
	mux.HandleFunc("/confirmation", func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(`<html><body><h1>Thank you for applying</h1></body></html>`))
	})
	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)
	return srv, fs
}

func chromeOrSkip(t *testing.T) RodBrowser {
	t.Helper()
	if testing.Short() {
		t.Skip("starts Chrome")
	}
	path, err := FindChrome()
	if err != nil {
		t.Skip("Chrome is not installed")
	}
	return RodBrowser{ChromePath: path, Headless: true}
}

func localPlan(t *testing.T, srv *httptest.Server, hosts []string, dryRun bool) SubmitPlan {
	cv := filepath.Join(t.TempDir(), "cv.pdf")
	if err := os.WriteFile(cv, []byte("%PDF-1.7"), 0o600); err != nil {
		t.Fatal(err)
	}
	form := Form{ATS: "test", URL: srv.URL + "/apply", Hosts: hosts}
	field := func(key, typ string) Field {
		return Field{Key: key, Type: typ, Selector: attrSelector("name", key)}
	}
	return SubmitPlan{Form: form, ArtifactsDir: t.TempDir(), DryRun: dryRun, ConfirmTimeout: 15 * time.Second, ChallengeTimeout: time.Second,
		Fields: []FilledField{
			{field("first_name", "text"), []string{"Sam"}},
			{field("why", "textarea"), []string{"Because the work matters."}},
			{field("auth", "select"), []string{"Yes"}},
			{field("sponsor", "radio"), []string{"No"}},
			{field("langs", "checkbox"), []string{"English", "French"}},
			{field("resume", "file"), []string{cv}},
		}}
}

func TestRodFillsAndSubmitsALocalForm(t *testing.T) {
	b := chromeOrSkip(t)
	srv, got := newFormServer(t)
	plan := localPlan(t, srv, []string{"127.0.0.1"}, false)
	ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
	defer cancel()
	res, err := b.Submit(ctx, plan)
	if err != nil {
		t.Fatal(err)
	}
	if res.Outcome != OutcomeSubmitted {
		t.Fatalf("outcome %s: %s", res.Outcome, res.Detail)
	}
	got.mu.Lock()
	defer got.mu.Unlock()
	want := map[string][]string{"first_name": {"Sam"}, "why": {"Because the work matters."}, "auth": {"y"}, "sponsor": {"s2"}, "langs": {"English", "French"}}
	for k, v := range want {
		if len(got.received[k]) != len(v) || got.received[k][0] != v[0] {
			t.Errorf("%s = %v, want %v", k, got.received[k], v)
		}
	}
	if got.resume != "cv.pdf" {
		t.Errorf("resume upload = %q", got.resume)
	}
	for _, name := range []string{"before.png", "after.png", "after.html"} {
		if _, err := os.Stat(filepath.Join(plan.ArtifactsDir, name)); err != nil {
			t.Errorf("missing artifact %s", name)
		}
	}
}

func TestRodRefusesAHostOffTheAllowlist(t *testing.T) {
	b := chromeOrSkip(t)
	srv, got := newFormServer(t)
	res, err := b.Submit(context.Background(), localPlan(t, srv, []string{"jobs.lever.co"}, false))
	if err != nil {
		t.Fatal(err)
	}
	got.mu.Lock()
	defer got.mu.Unlock()
	if res.Outcome != OutcomeNeedsHuman || got.received != nil {
		t.Fatalf("outcome %s, received %v", res.Outcome, got.received)
	}
}

func TestRodDryRunSendsNothing(t *testing.T) {
	b := chromeOrSkip(t)
	srv, got := newFormServer(t)
	plan := localPlan(t, srv, []string{"127.0.0.1"}, true)
	res, err := b.Submit(context.Background(), plan)
	if err != nil {
		t.Fatal(err)
	}
	got.mu.Lock()
	defer got.mu.Unlock()
	if res.Outcome != OutcomeDryRun || got.received != nil {
		t.Fatalf("outcome %s, received %v", res.Outcome, got.received)
	}
	if _, err := os.Stat(filepath.Join(plan.ArtifactsDir, "before.png")); err != nil {
		t.Fatal("a dry run should still screenshot the filled form")
	}
}
