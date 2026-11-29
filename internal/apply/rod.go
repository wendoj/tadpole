package apply

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"github.com/go-rod/rod"
	"github.com/go-rod/rod/lib/input"
	"github.com/go-rod/rod/lib/launcher"
	"github.com/go-rod/rod/lib/proto"
)

var ErrNoChrome = errors.New("no Chrome or Chromium found; install Google Chrome to let tadpole fill application forms")

const (
	pageTimeout  = 30 * time.Second
	fieldTimeout = 10 * time.Second
	pollInterval = 500 * time.Millisecond
)

var (
	confirmationText = regexp.MustCompile(`(?i)(thank you for (applying|your application|your interest)|thanks for applying|application (has been |was )?(successfully )?(submitted|received)|we.?ve received your application)`)
	confirmationPath = regexp.MustCompile(`(?i)/(confirmation|thanks|thank-you|thank_you)(/|$|\?)`)
	challengeFrames  = `iframe[src*="recaptcha/api2/bframe"], iframe[src*="recaptcha/enterprise/bframe"], iframe[src*="hcaptcha.com"][src*="frame=challenge"], iframe[title*="challenge" i]`
	submitButtons    = []string{`#application-form button[type="submit"]`, `#btn-submit`, `form button[type="submit"]`, `button[type="submit"]`}
	validationErrors = `[aria-invalid="true"], .error-message:not(:empty), .application-error:not(:empty), [role="alert"]:not(:empty)`
)

type RodBrowser struct {
	ChromePath string
	Headless   bool
}

func FindChrome() (string, error) {
	path, ok := launcher.LookPath()
	if !ok {
		return "", ErrNoChrome
	}
	return path, nil
}

func (b RodBrowser) launch(ctx context.Context, headless bool) (*rod.Browser, func(), error) {
	profileDir, err := os.MkdirTemp("", "tadpole-chrome-")
	if err != nil {
		return nil, nil, err
	}
	l := launcher.New().Context(ctx).Bin(b.ChromePath).Headless(headless).Leakless(false).UserDataDir(profileDir).
		Set("window-size", "1280,1000").Set("no-first-run").Set("no-default-browser-check")
	controlURL, err := l.Launch()
	if err != nil {
		os.RemoveAll(profileDir)
		return nil, nil, fmt.Errorf("start Chrome: %w", err)
	}
	browser := rod.New().ControlURL(controlURL).Context(ctx)
	if err := browser.Connect(); err != nil {
		l.Kill()
		os.RemoveAll(profileDir)
		return nil, nil, err
	}
	cleanup := func() {
		_ = browser.Close()
		l.Kill()
		os.RemoveAll(profileDir)
	}
	return browser, cleanup, nil
}

func openOnAllowedHost(browser *rod.Browser, form Form) (*rod.Page, error) {
	page, err := browser.Page(proto.TargetCreateTarget{URL: form.URL})
	if err != nil {
		return nil, err
	}
	if err := page.Timeout(pageTimeout).WaitLoad(); err != nil {
		return nil, fmt.Errorf("the form did not load: %w", err)
	}
	if err := requireAllowedHost(page, form); err != nil {
		return nil, err
	}
	return page, nil
}

func requireAllowedHost(page *rod.Page, form Form) error {
	info, err := page.Info()
	if err != nil {
		return err
	}
	u, err := url.Parse(info.URL)
	if err != nil {
		return err
	}
	for _, h := range form.Hosts {
		if strings.EqualFold(u.Hostname(), h) {
			return nil
		}
	}
	return fmt.Errorf("%w: the form is on %s, which is not an allowed %s host", ErrHostNotAllowed, u.Hostname(), form.ATS)
}

var ErrHostNotAllowed = errors.New("refusing to send the application")

func (b RodBrowser) ExtractForm(ctx context.Context, ats, formURL string) (Form, error) {
	browser, cleanup, err := b.launch(ctx, true)
	if err != nil {
		return Form{}, err
	}
	defer cleanup()
	form := Form{ATS: ats, URL: formURL, Hosts: AllowedHosts(ats)}
	page, err := openOnAllowedHost(browser, form)
	if err != nil {
		return Form{}, err
	}
	if _, err := page.Timeout(pageTimeout).Element("input[name], textarea[name], input[id], textarea[id]"); err != nil {
		return Form{}, fmt.Errorf("no form fields appeared: %w", ErrNeedsHuman)
	}
	res, err := page.Eval(extractFieldsJS)
	if err != nil {
		return Form{}, err
	}
	var raw []struct {
		Key, Label, Type, Selector, Widget string
		Required                           bool
		Options                            []string
	}
	if err := json.Unmarshal([]byte(res.Value.Str()), &raw); err != nil {
		return Form{}, err
	}
	for _, r := range raw {
		f := Field{Key: r.Key, Label: r.Label, Type: r.Type, Selector: r.Selector, Widget: r.Widget,
			Required: r.Required, Options: r.Options, Kind: KindCustom}
		classifyGeneric(&f)
		form.Fields = append(form.Fields, f)
	}
	sortFields(form.Fields)
	return form, nil
}

var genericStandard = []struct {
	re      *regexp.Regexp
	profile string
}{
	{regexp.MustCompile(`(?i)^(full )?name$|_systemfield_name`), "full_name"},
	{regexp.MustCompile(`(?i)^first name`), "first_name"},
	{regexp.MustCompile(`(?i)^last name|^surname`), "last_name"},
	{regexp.MustCompile(`(?i)^e-?mail|_systemfield_email`), "email"},
	{regexp.MustCompile(`(?i)^phone|_systemfield_phone`), "phone"},
	{regexp.MustCompile(`(?i)linked\s?in`), "linkedin"},
	{regexp.MustCompile(`(?i)git\s?hub`), "github"},
	{regexp.MustCompile(`(?i)^(personal )?(website|portfolio)`), "website"},
	{regexp.MustCompile(`(?i)^(current )?(location|city)`), "location"},
	{regexp.MustCompile(`(?i)resume|cv\b|_systemfield_resume`), "resume"},
}

func classifyGeneric(f *Field) {
	if f.Type == "file" {
		f.Kind = KindFile
	}
	for _, s := range genericStandard {
		if s.re.MatchString(f.Label) || s.re.MatchString(f.Key) {
			if s.profile == "resume" && f.Type != "file" {
				continue
			}
			f.Profile = s.profile
			if f.Kind != KindFile {
				f.Kind = KindStandard
			}
			return
		}
	}
	if regexp.MustCompile(`(?i)\b(gender|race|ethnic|veteran|disabilit|sexual orientation|pronoun)`).MatchString(f.Label) {
		f.Kind = KindEEO
		return
	}
	f.Kind = classifyKind(f.Label, f.Kind)
}

const extractFieldsJS = `() => {
  const out = [];
  const seen = new Set();
  const labelFor = (el) => {
    const own = el.labels && el.labels[0] && el.labels[0].innerText;
    const aria = el.getAttribute('aria-label');
    const byId = el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby').split(' ')[0]);
    const wrap = el.closest('fieldset, [class*="field"], [class*="question"], li, div');
    const legend = wrap && wrap.querySelector('legend, label');
    return ((own || aria || (byId && byId.innerText) || (legend && legend.innerText) || '') + '').replace(/\s+/g, ' ').trim();
  };
  const sel = (el) => el.id ? '[id="' + el.id.replace(/"/g, '\\"') + '"]' : '[name="' + el.name.replace(/"/g, '\\"') + '"]';
  for (const el of document.querySelectorAll('input, textarea, select')) {
    const type = (el.getAttribute('type') || el.tagName).toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image', 'search'].includes(type)) continue;
    if (!el.name && !el.id) continue;
    const key = el.name || el.id;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const field = { Key: key, Label: labelFor(el), Required: el.required || el.getAttribute('aria-required') === 'true', Options: [] };
    if (type === 'radio' || type === 'checkbox') {
      const group = document.querySelectorAll('[name="' + el.name.replace(/"/g, '\\"') + '"]');
      field.Type = type;
      field.Selector = '[name="' + el.name.replace(/"/g, '\\"') + '"]';
      for (const o of group) field.Options.push(((o.labels && o.labels[0] && o.labels[0].innerText) || o.value || '').trim());
      const fs = el.closest('fieldset');
      const groupLabel = fs && (fs.querySelector('legend') || fs.querySelector('label:not(:has(input))'));
      if (groupLabel) field.Label = groupLabel.innerText.replace(/\s+/g, ' ').trim();
    } else if (el.tagName === 'SELECT') {
      field.Type = el.multiple ? 'multiselect' : 'select';
      field.Selector = sel(el);
      for (const o of el.options) if (o.value) field.Options.push(o.text.trim());
    } else if (el.getAttribute('role') === 'combobox') {
      field.Type = 'select';
      field.Widget = 'combobox';
      field.Selector = sel(el);
    } else {
      field.Type = type === 'file' ? 'file' : el.tagName === 'TEXTAREA' ? 'textarea' : 'text';
      field.Selector = sel(el);
    }
    out.push(field);
  }
  return JSON.stringify(out);
}`

func (b RodBrowser) Submit(ctx context.Context, plan SubmitPlan) (SubmitResult, error) {
	if err := os.MkdirAll(plan.ArtifactsDir, 0o700); err != nil {
		return SubmitResult{}, err
	}
	browser, cleanup, err := b.launch(ctx, b.Headless)
	if err != nil {
		return SubmitResult{Outcome: OutcomeFailed, Detail: err.Error()}, nil
	}
	defer cleanup()
	page, err := openOnAllowedHost(browser, plan.Form)
	if err != nil {
		outcome := OutcomeFailed
		if errors.Is(err, ErrHostNotAllowed) {
			outcome = OutcomeNeedsHuman
		}
		return SubmitResult{Outcome: outcome, Detail: err.Error()}, nil
	}
	for _, f := range plan.Fields {
		if err := fill(page, f); err != nil {
			saveArtifacts(page, plan.ArtifactsDir, "failed")
			return SubmitResult{Outcome: OutcomeFailed, Detail: fmt.Sprintf("could not fill %q: %v", f.Field.Label, err)}, nil
		}
	}
	saveArtifacts(page, plan.ArtifactsDir, "before")
	if plan.DryRun {
		return SubmitResult{Outcome: OutcomeDryRun, Detail: "filled every field and stopped before submitting"}, nil
	}
	if err := requireAllowedHost(page, plan.Form); err != nil {
		return SubmitResult{Outcome: OutcomeNeedsHuman, Detail: err.Error()}, nil
	}
	button, err := findSubmit(page)
	if err != nil {
		return SubmitResult{Outcome: OutcomeFailed, Detail: "no submit button found"}, nil
	}
	if err := button.Click(proto.InputMouseButtonLeft, 1); err != nil {
		return SubmitResult{Outcome: OutcomeFailed, Detail: "could not click submit: " + err.Error()}, nil
	}
	result := awaitOutcome(ctx, page, plan)
	saveArtifacts(page, plan.ArtifactsDir, "after")
	return result, nil
}

func fill(page *rod.Page, f FilledField) error {
	p := page.Timeout(fieldTimeout)
	switch f.Field.Type {
	case "file":
		el, err := p.Element(f.Field.Selector)
		if err != nil {
			return err
		}
		return el.SetFiles(f.Values)
	case "radio", "checkbox":
		for _, v := range f.Values {
			el, err := p.ElementByJS(rod.Eval(choiceByLabelJS, f.Field.Selector, v))
			if err != nil {
				return fmt.Errorf("option %q not found", v)
			}
			if err := el.Click(proto.InputMouseButtonLeft, 1); err != nil {
				return err
			}
		}
		return nil
	case "select", "multiselect":
		el, err := p.Element(f.Field.Selector)
		if err != nil {
			return err
		}
		if f.Field.Widget == "combobox" {
			for _, v := range f.Values {
				if err := el.Click(proto.InputMouseButtonLeft, 1); err != nil {
					return err
				}
				if err := el.Input(v); err != nil {
					return err
				}
				time.Sleep(300 * time.Millisecond)
				if err := page.Keyboard.Type(input.Enter); err != nil {
					return err
				}
			}
			return nil
		}
		return el.Select(f.Values, true, rod.SelectorTypeText)
	default:
		el, err := p.Element(f.Field.Selector)
		if err != nil {
			return err
		}
		if err := el.SelectAllText(); err != nil {
			return err
		}
		return el.Input(strings.Join(f.Values, "\n"))
	}
}

const choiceByLabelJS = `(selector, wanted) => {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  return [...document.querySelectorAll(selector)].find((el) =>
    el.value === wanted || clean(el.labels && el.labels[0] && el.labels[0].innerText) === wanted ||
    clean(el.closest('label') && el.closest('label').innerText) === wanted) || null;
}`

func findSubmit(page *rod.Page) (*rod.Element, error) {
	for _, sel := range submitButtons {
		if has, el, err := page.Has(sel); err == nil && has {
			return el, nil
		}
	}
	return page.Timeout(fieldTimeout).ElementR("button", `(?i)submit`)
}

func awaitOutcome(ctx context.Context, page *rod.Page, plan SubmitPlan) SubmitResult {
	deadline := time.Now().Add(plan.ConfirmTimeout)
	var challengeDeadline time.Time
	var invalidSince time.Time
	for time.Now().Before(deadline) || !challengeDeadline.IsZero() && time.Now().Before(challengeDeadline) {
		if ctx.Err() != nil {
			return SubmitResult{Outcome: OutcomeUnknown, Detail: "tadpole stopped while waiting for the confirmation"}
		}
		finalURL := currentURL(page)
		if confirmed(page, finalURL) {
			return SubmitResult{Outcome: OutcomeSubmitted, Detail: "the employer's site confirmed the application", FinalURL: finalURL}
		}
		if visible(page, challengeFrames) {
			if challengeDeadline.IsZero() {
				challengeDeadline = time.Now().Add(plan.ChallengeTimeout)
				deadline = challengeDeadline
				_, _ = page.Activate()
				if plan.OnChallenge != nil {
					plan.OnChallenge()
				}
			}
		} else if visible(page, validationErrors) {
			if invalidSince.IsZero() {
				invalidSince = time.Now()
			} else if time.Since(invalidSince) > 5*time.Second {
				return SubmitResult{Outcome: OutcomeFailed, Detail: "the form rejected the answers: " + errorText(page), FinalURL: finalURL}
			}
		}
		time.Sleep(pollInterval)
	}
	if !challengeDeadline.IsZero() {
		return SubmitResult{Outcome: OutcomeNeedsHuman, Detail: "a CAPTCHA appeared and was not solved in time; finish the application by hand"}
	}
	return SubmitResult{Outcome: OutcomeUnknown, Detail: "no confirmation appeared after submitting; check your email or the employer's site"}
}

func currentURL(page *rod.Page) string {
	info, err := page.Info()
	if err != nil {
		return ""
	}
	return info.URL
}

func confirmed(page *rod.Page, pageURL string) bool {
	if u, err := url.Parse(pageURL); err == nil && confirmationPath.MatchString(u.Path) {
		return true
	}
	body, err := page.Timeout(time.Second).Element("body")
	if err != nil {
		return false
	}
	text, err := body.Text()
	return err == nil && confirmationText.MatchString(text)
}

func visible(page *rod.Page, selector string) bool {
	els, err := page.Timeout(time.Second).Elements(selector)
	if err != nil {
		return false
	}
	for _, el := range els {
		if ok, err := el.Visible(); err == nil && ok {
			return true
		}
	}
	return false
}

func errorText(page *rod.Page) string {
	els, err := page.Timeout(time.Second).Elements(`.error-message, .application-error, [role="alert"]`)
	if err != nil {
		return "validation errors on the page"
	}
	var parts []string
	for _, el := range els {
		if t, err := el.Text(); err == nil && strings.TrimSpace(t) != "" {
			parts = append(parts, strings.TrimSpace(t))
		}
	}
	if len(parts) == 0 {
		return "validation errors on the page"
	}
	return strings.Join(parts, "; ")
}

func saveArtifacts(page *rod.Page, dir, name string) {
	if shot, err := page.Screenshot(true, nil); err == nil {
		_ = os.WriteFile(filepath.Join(dir, name+".png"), shot, 0o600)
	}
	if html, err := page.HTML(); err == nil {
		_ = os.WriteFile(filepath.Join(dir, name+".html"), []byte(html), 0o600)
	}
}
