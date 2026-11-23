package source

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"

	"github.com/wendoj/tadpole/services/crawler/internal/fetch"
)

// Workday reads the public job search API behind <tenant>.<dc>.myworkdayjobs.com (spec §5.5).
// One board is many requests, so every request waits on Wait itself.
type Workday struct {
	Client *fetch.Client
	// BaseURL replaces https://<tenant>.<dc>.myworkdayjobs.com for every tenant. Tests only.
	BaseURL string
	Wait    func(ctx context.Context, host string) error
	// WantDetail picks the non-senior postings worth a detail request. Nil means all of them.
	WantDetail func(title string) bool
}

const (
	workdayPageSize = 20
	workdayMaxPages = 100
)

// Details cost one request per posting, so senior roles are stored from the list alone (spec §5.5).
var workdaySenior = regexp.MustCompile(
	`(?i)\b(senior|sr\.?|lead|principal|staff|manager|head of|director|vice president|vp|executive director|managing director)\b`,
)

type workdayPage struct {
	Total    int              `json:"total"`
	Postings []workdayPosting `json:"jobPostings"`
}

type workdayPosting struct {
	Title         string `json:"title"`
	ExternalPath  string `json:"externalPath"`
	LocationsText string `json:"locationsText"`
}

type workdayDetail struct {
	Info struct {
		Title               string   `json:"title"`
		Description         string   `json:"jobDescription"`
		Location            string   `json:"location"`
		AdditionalLocations []string `json:"additionalLocations"`
		StartDate           string   `json:"startDate"`
		EndDate             string   `json:"endDate"`
		ExternalURL         string   `json:"externalUrl"`
		RemoteType          string   `json:"remoteType"`
		Country             struct {
			Descriptor string `json:"descriptor"`
		} `json:"country"`
	} `json:"jobPostingInfo"`
}

type workdayBoard struct {
	tenant, dc, site string
}

func parseWorkdaySlug(slug string) (workdayBoard, error) {
	parts := strings.Split(slug, "/")
	if len(parts) != 3 || parts[0] == "" || parts[1] == "" || parts[2] == "" {
		return workdayBoard{}, fmt.Errorf("workday slug %q is not tenant/dc/site", slug)
	}
	return workdayBoard{parts[0], parts[1], parts[2]}, nil
}

func (w Workday) Host() string { return "myworkdayjobs.com" }

func (w Workday) origin(b workdayBoard) string {
	if w.BaseURL != "" {
		return w.BaseURL
	}
	return "https://" + b.tenant + "." + b.dc + ".myworkdayjobs.com"
}

// Fetch ignores etag: the API sends none, so a Workday board never answers 304.
func (w Workday) Fetch(ctx context.Context, slug, _ string) (Result, error) {
	b, err := parseWorkdaySlug(slug)
	if err != nil {
		return Result{Status: StatusError}, err
	}
	origin := w.origin(b)
	api := origin + "/wday/cxs/" + url.PathEscape(b.tenant) + "/" + url.PathEscape(b.site)

	var pages []json.RawMessage
	var postings []workdayPosting
	total := -1
	for page := 0; page < workdayMaxPages; page++ {
		body, _ := json.Marshal(map[string]any{
			"appliedFacets": map[string]any{},
			"limit":         workdayPageSize,
			"offset":        page * workdayPageSize,
			"searchText":    "",
		})
		res, err := w.request(ctx, origin, func() (fetch.Response, error) { return w.Client.PostJSON(ctx, api+"/jobs", body) })
		if err != nil {
			return Result{Status: StatusError}, err
		}
		if res.Status == http.StatusNotFound || (page == 0 && res.Status == http.StatusUnprocessableEntity) {
			// Workday answers 422 for a site name the tenant doesn't have.
			return Result{Status: StatusNotFound, HTTPStatus: res.Status}, nil
		}
		if res.Status != http.StatusOK {
			return Result{Status: StatusError, HTTPStatus: res.Status}, fmt.Errorf("unexpected HTTP %d", res.Status)
		}
		p, err := decode[workdayPage](res.Body)
		if err != nil {
			return Result{Status: StatusError, HTTPStatus: res.Status}, fmt.Errorf("parse: %w", err)
		}
		pages = append(pages, res.Body)
		postings = append(postings, p.Postings...)
		// Later pages report total 0, so only the first page's count is trusted.
		if total < 0 {
			total = p.Total
		}
		if len(p.Postings) == 0 || len(postings) >= total {
			break
		}
	}

	details := map[string]json.RawMessage{}
	jobs := make([]RawJob, 0, len(postings))
	for _, p := range postings {
		if p.ExternalPath == "" {
			continue
		}
		job := RawJob{
			ExternalID: p.ExternalPath,
			Title:      p.Title,
			Locations:  []string{p.LocationsText},
			ApplyURL:   origin + "/" + b.site + p.ExternalPath,
		}
		if !workdaySenior.MatchString(p.Title) && (w.WantDetail == nil || w.WantDetail(p.Title)) {
			res, err := w.request(ctx, origin, func() (fetch.Response, error) { return w.Client.Get(ctx, api+p.ExternalPath, "") })
			if err != nil {
				return Result{Status: StatusError}, err
			}
			if res.Status == http.StatusOK {
				d, err := decode[workdayDetail](res.Body)
				if err != nil {
					return Result{Status: StatusError, HTTPStatus: res.Status}, fmt.Errorf("parse %s: %w", p.ExternalPath, err)
				}
				details[p.ExternalPath] = res.Body
				applyDetail(&job, d)
			}
		}
		jobs = append(jobs, job)
	}

	raw, err := json.Marshal(map[string]any{"pages": pages, "details": details})
	if err != nil {
		return Result{Status: StatusError}, err
	}
	return Result{Status: StatusOK, HTTPStatus: http.StatusOK, Raw: raw, Jobs: jobs}, nil
}

func (w Workday) request(ctx context.Context, origin string, do func() (fetch.Response, error)) (fetch.Response, error) {
	if w.Wait != nil {
		if err := w.Wait(ctx, hostOf(origin)); err != nil {
			return fetch.Response{}, err
		}
	}
	return do()
}

func applyDetail(job *RawJob, d workdayDetail) {
	i := d.Info
	if i.Title != "" {
		job.Title = i.Title
	}
	job.HTML = i.Description
	if i.Location != "" {
		loc := i.Location
		if c := i.Country.Descriptor; c != "" && !strings.Contains(loc, c) {
			loc += ", " + c
		}
		job.Locations = append([]string{loc}, i.AdditionalLocations...)
	}
	job.WorkplaceHint = strings.ToLower(i.RemoteType)
	if i.ExternalURL != "" {
		job.ApplyURL = i.ExternalURL
	}
	job.PostedAt = parseDate(i.StartDate)
	job.Deadline = parseDate(i.EndDate)
}

func parseDate(s string) *time.Time {
	if s == "" {
		return nil
	}
	t, err := time.Parse(time.DateOnly, s)
	if err != nil {
		return parseTime(s)
	}
	return &t
}
