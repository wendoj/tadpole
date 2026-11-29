package apply

import (
	"context"
	"time"
)

type Outcome string

const (
	OutcomeSubmitted  Outcome = "submitted"
	OutcomeFailed     Outcome = "failed"
	OutcomeNeedsHuman Outcome = "needs_human"
	OutcomeUnknown    Outcome = "unknown"
	OutcomeDryRun     Outcome = "dry_run"
)

type FilledField struct {
	Field  Field
	Values []string
}

type SubmitPlan struct {
	ApplicationID    string
	Form             Form
	Fields           []FilledField
	ArtifactsDir     string
	DryRun           bool
	ChallengeTimeout time.Duration
	ConfirmTimeout   time.Duration
	OnChallenge      func()
}

type SubmitResult struct {
	Outcome  Outcome
	Detail   string
	FinalURL string
}

type Browser interface {
	ExtractForm(ctx context.Context, ats, url string) (Form, error)
	Submit(ctx context.Context, plan SubmitPlan) (SubmitResult, error)
}
