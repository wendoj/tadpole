package normalize

import (
	"encoding/json"
	"os"
	"slices"
	"testing"

	"github.com/wendoj/tadpole/services/crawler/internal/source"
)

// enums.json is exported from @tadpole/schema (pnpm schema:export). Every value the
// crawler can write must be one the database CHECK constraints accept.
func loadEnums(t *testing.T) map[string][]string {
	t.Helper()
	b, err := os.ReadFile("../../../../packages/schema/json/enums.json")
	if err != nil {
		t.Fatalf("read enums.json (run pnpm schema:export): %v", err)
	}
	var m map[string][]string
	if err := json.Unmarshal(b, &m); err != nil {
		t.Fatal(err)
	}
	return m
}

func TestClassifierTypesExistInSchema(t *testing.T) {
	allowed := loadEnums(t)["opportunityTypes"]
	for _, r := range rules {
		if !slices.Contains(allowed, r.typ) {
			t.Errorf("rule type %q is not in @tadpole/schema OPPORTUNITY_TYPES", r.typ)
		}
	}
	if !slices.Contains(allowed, "not_early_careers") {
		t.Error("not_early_careers missing from schema")
	}
}

func TestCrawlStatusesExistInSchema(t *testing.T) {
	allowed := loadEnums(t)["crawlStatuses"]
	for _, s := range []source.Status{source.StatusOK, source.StatusNotModified, source.StatusNotFound, source.StatusError} {
		if !slices.Contains(allowed, string(s)) {
			t.Errorf("status %q is not in @tadpole/schema CRAWL_STATUSES", s)
		}
	}
}
