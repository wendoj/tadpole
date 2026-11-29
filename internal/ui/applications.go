package ui

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strings"

	"github.com/wendoj/tadpole/internal/apply"
	"github.com/wendoj/tadpole/internal/store"
)

var artifactFiles = []string{"before.png", "after.png", "failed.png"}

type appRow struct {
	Key, Label, Kind, Value string
	Required, Consent       bool
	Options                 []string
}

type appView struct {
	store.Application
	Rows        []appRow
	Reviewable  bool
	Uncertain   bool
	Screenshots []string
}

type appGroup struct {
	Title string
	Apps  []appView
}

type applicationsData struct {
	layout
	Groups   []appGroup
	Any      bool
	DailyCap int
	WorkerOn bool
	Error    string
}

func (s *Server) viewApplication(a store.Application) appView {
	v := appView{Application: a, Reviewable: a.State == store.AwaitingApproval, Uncertain: a.State == store.Unknown}
	if form, err := apply.FormOf(a); err == nil {
		for _, f := range form.Fields {
			row := appRow{Key: f.Key, Label: f.Label, Kind: string(f.Kind), Required: f.Required, Consent: f.Kind == apply.KindConsent, Options: f.Options}
			if value, ok := a.Answers[f.Key]; ok {
				row.Value = fmt.Sprint(value)
			} else if !row.Consent {
				row.Value = "(left blank)"
			}
			v.Rows = append(v.Rows, row)
		}
	}
	for _, name := range artifactFiles {
		if _, err := os.Stat(filepath.Join(apply.ArtifactsDir(s.Home, a.ID), name)); err == nil {
			v.Screenshots = append(v.Screenshots, name)
		}
	}
	return v
}

func (s *Server) applicationsPage(w http.ResponseWriter, r *http.Request) {
	d := applicationsData{layout: s.layout("Applications", "applications"), DailyCap: s.DailyCap, WorkerOn: s.WorkerOn}
	groups := []struct {
		title  string
		states []store.AppState
	}{
		{"Waiting for your approval", []store.AppState{store.AwaitingApproval}},
		{"Did these reach the employer?", []store.AppState{store.Unknown}},
		{"Needs you", []store.AppState{store.NeedsHuman, store.FormChanged, store.Draft}},
		{"Sending", []store.AppState{store.Approved, store.Submitting}},
		{"History", []store.AppState{store.Submitted, store.Failed, store.Discarded}},
	}
	for _, g := range groups {
		apps, err := s.Store.ListApplications(r.Context(), g.states, 100)
		if err != nil {
			d.Error = err.Error()
			break
		}
		group := appGroup{Title: g.title}
		for _, a := range apps {
			group.Apps = append(group.Apps, s.viewApplication(a))
		}
		d.Any = d.Any || len(apps) > 0
		d.Groups = append(d.Groups, group)
	}
	s.render(w, "applications", "layout", d)
}

func (s *Server) renderApplication(w http.ResponseWriter, r *http.Request, id string, actionErr error) {
	a, err := s.Store.GetApplication(r.Context(), id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusNotFound)
		return
	}
	v := s.viewApplication(a)
	if actionErr != nil {
		v.Detail = "Not done: " + actionErr.Error()
	}
	s.render(w, "applications", "application", v)
}

func (s *Server) approveApplication(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if err := r.ParseForm(); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	consents := map[string]string{}
	for key, values := range r.PostForm {
		if field, ok := strings.CutPrefix(key, "consent:"); ok && len(values) == 1 && values[0] != "" {
			consents[field] = values[0]
		}
	}
	s.renderApplication(w, r, id, s.Apply.Approve(r.Context(), id, consents))
}

func (s *Server) discardApplication(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	s.renderApplication(w, r, id, s.Store.DiscardApplication(r.Context(), id))
}

func (s *Server) resolveApplication(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	s.renderApplication(w, r, id, s.Store.ResolveUnknown(r.Context(), id, r.URL.Query().Get("submitted") == "yes"))
}

func (s *Server) applicationArtifact(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("file")
	if !slices.Contains(artifactFiles, name) {
		http.NotFound(w, r)
		return
	}
	id := r.PathValue("id")
	if _, err := s.Store.GetApplication(r.Context(), id); errors.Is(err, store.ErrNotFound) {
		http.NotFound(w, r)
		return
	}
	http.ServeFile(w, r, filepath.Join(apply.ArtifactsDir(s.Home, id), name))
}
