package profile

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/mail"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

type Profile struct {
	Basics    Basics      `json:"basics"`
	Work      []Work      `json:"work,omitempty"`
	Education []Education `json:"education,omitempty"`
	Skills    []Skill     `json:"skills,omitempty"`
	Projects  []Project   `json:"projects,omitempty"`
	Tadpole   Extras      `json:"tadpole,omitzero"`
}

type Basics struct {
	Name     string          `json:"name" jsonschema:"full name as it should appear on applications"`
	Label    string          `json:"label,omitempty" jsonschema:"headline, e.g. Backend engineer"`
	Email    string          `json:"email"`
	Phone    string          `json:"phone,omitempty" jsonschema:"international format, e.g. +44 7700 900123"`
	URL      string          `json:"url,omitempty"`
	Summary  string          `json:"summary,omitempty"`
	Location Location        `json:"location,omitzero"`
	Profiles []SocialProfile `json:"profiles,omitempty"`
}

type Location struct {
	City        string `json:"city,omitempty"`
	Region      string `json:"region,omitempty"`
	CountryCode string `json:"countryCode,omitempty" jsonschema:"ISO 3166-1 alpha-2, e.g. GB"`
}

type SocialProfile struct {
	Network  string `json:"network" jsonschema:"e.g. LinkedIn or GitHub"`
	Username string `json:"username,omitempty"`
	URL      string `json:"url"`
}

type Work struct {
	Name       string   `json:"name" jsonschema:"employer"`
	Position   string   `json:"position"`
	StartDate  string   `json:"startDate,omitempty" jsonschema:"YYYY-MM or YYYY-MM-DD"`
	EndDate    string   `json:"endDate,omitempty" jsonschema:"YYYY-MM or YYYY-MM-DD; empty if current"`
	Summary    string   `json:"summary,omitempty"`
	Highlights []string `json:"highlights,omitempty"`
}

type Education struct {
	Institution string `json:"institution"`
	Area        string `json:"area,omitempty" jsonschema:"subject, e.g. Computer Science"`
	StudyType   string `json:"studyType,omitempty" jsonschema:"e.g. BSc or MEng"`
	StartDate   string `json:"startDate,omitempty"`
	EndDate     string `json:"endDate,omitempty" jsonschema:"graduation date, expected if in the future"`
	Score       string `json:"score,omitempty" jsonschema:"e.g. First or 3.8 GPA"`
}

type Skill struct {
	Name     string   `json:"name"`
	Keywords []string `json:"keywords,omitempty"`
}

type Project struct {
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
	URL         string `json:"url,omitempty"`
}

type Extras struct {
	CVPath            string            `json:"cvPath,omitempty" jsonschema:"absolute path to the CV PDF to upload"`
	WorkAuthorization map[string]string `json:"workAuthorization,omitempty" jsonschema:"per ISO country code: citizen, permanent_resident, visa or needs_sponsorship"`
	NoticePeriod      string            `json:"noticePeriod,omitempty" jsonschema:"e.g. 1 month or available immediately"`
	SalaryExpectation *Money            `json:"salaryExpectation,omitempty"`
	Pronouns          string            `json:"pronouns,omitempty"`
	EEO               string            `json:"eeo,omitempty" jsonschema:"decline (default) or answer"`
	Answers           map[string]string `json:"answers,omitempty" jsonschema:"reusable answers to common form questions, keyed by a short slug"`
}

type Money struct {
	Amount   int64  `json:"amount" jsonschema:"in major units, e.g. 45000"`
	Currency string `json:"currency" jsonschema:"GBP, USD or CAD"`
	Period   string `json:"period" jsonschema:"year, month, week, day or hour"`
}

type FieldError struct {
	Field   string `json:"field"`
	Problem string `json:"problem"`
}

type ValidationError struct{ Fields []FieldError }

func (v *ValidationError) Error() string {
	parts := make([]string, len(v.Fields))
	for i, f := range v.Fields {
		parts[i] = f.Field + ": " + f.Problem
	}
	return "invalid profile: " + strings.Join(parts, "; ")
}

var (
	ErrMissing   = errors.New("no profile yet; create one with tadpole profile set or the set_profile tool")
	countryCode  = regexp.MustCompile(`^[A-Z]{2}$`)
	partialDate  = regexp.MustCompile(`^\d{4}(-\d{2}(-\d{2})?)?$`)
	authStatuses = map[string]bool{"citizen": true, "permanent_resident": true, "visa": true, "needs_sponsorship": true}
	currencies   = map[string]bool{"GBP": true, "USD": true, "CAD": true}
	periods      = map[string]bool{"year": true, "month": true, "week": true, "day": true, "hour": true}
)

func (p Profile) Validate() error {
	var errs []FieldError
	add := func(field, problem string) { errs = append(errs, FieldError{field, problem}) }
	if strings.TrimSpace(p.Basics.Name) == "" {
		add("basics.name", "is required")
	}
	if _, err := mail.ParseAddress(p.Basics.Email); err != nil || !strings.Contains(p.Basics.Email, "@") {
		add("basics.email", "must be an email address")
	}
	if cc := p.Basics.Location.CountryCode; cc != "" && !countryCode.MatchString(cc) {
		add("basics.location.countryCode", "must be an ISO 3166-1 alpha-2 code such as GB")
	}
	for i, w := range p.Work {
		checkDate(add, fmt.Sprintf("work[%d].startDate", i), w.StartDate)
		checkDate(add, fmt.Sprintf("work[%d].endDate", i), w.EndDate)
	}
	for i, e := range p.Education {
		checkDate(add, fmt.Sprintf("education[%d].startDate", i), e.StartDate)
		checkDate(add, fmt.Sprintf("education[%d].endDate", i), e.EndDate)
	}
	if path := p.Tadpole.CVPath; path != "" {
		if !filepath.IsAbs(path) {
			add("tadpole.cvPath", "must be an absolute path")
		} else if info, err := os.Stat(path); err != nil || info.IsDir() {
			add("tadpole.cvPath", "must point to an existing file")
		} else if !strings.EqualFold(filepath.Ext(path), ".pdf") {
			add("tadpole.cvPath", "must be a PDF")
		}
	}
	for country, status := range p.Tadpole.WorkAuthorization {
		if !countryCode.MatchString(country) {
			add("tadpole.workAuthorization."+country, "keys must be ISO country codes such as GB")
		}
		if !authStatuses[status] {
			add("tadpole.workAuthorization."+country, "must be citizen, permanent_resident, visa or needs_sponsorship")
		}
	}
	if m := p.Tadpole.SalaryExpectation; m != nil {
		if m.Amount <= 0 {
			add("tadpole.salaryExpectation.amount", "must be positive")
		}
		if !currencies[m.Currency] {
			add("tadpole.salaryExpectation.currency", "must be GBP, USD or CAD")
		}
		if !periods[m.Period] {
			add("tadpole.salaryExpectation.period", "must be year, month, week, day or hour")
		}
	}
	if eeo := p.Tadpole.EEO; eeo != "" && eeo != "decline" && eeo != "answer" {
		add("tadpole.eeo", "must be decline or answer")
	}
	if len(errs) > 0 {
		return &ValidationError{Fields: errs}
	}
	return nil
}

func checkDate(add func(string, string), field, value string) {
	if value != "" && !partialDate.MatchString(value) {
		add(field, "must be YYYY, YYYY-MM or YYYY-MM-DD")
	}
}

func Path(home string) string { return filepath.Join(home, "profile.json") }

func Load(home string) (Profile, error) {
	b, err := os.ReadFile(Path(home))
	if errors.Is(err, os.ErrNotExist) {
		return Profile{}, ErrMissing
	}
	if err != nil {
		return Profile{}, err
	}
	var p Profile
	if err := json.Unmarshal(b, &p); err != nil {
		return Profile{}, fmt.Errorf("%s: %w", Path(home), err)
	}
	return p, nil
}

func Save(home string, p Profile) error {
	if err := p.Validate(); err != nil {
		return err
	}
	if err := os.MkdirAll(home, 0o700); err != nil {
		return err
	}
	b, err := json.MarshalIndent(p, "", "  ")
	if err != nil {
		return err
	}
	tmp := Path(home) + ".tmp"
	if err := os.WriteFile(tmp, append(b, '\n'), 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, Path(home))
}
