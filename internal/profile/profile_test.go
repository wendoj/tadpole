package profile

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
)

func valid() Profile {
	return Profile{Basics: Basics{Name: "Sam Example", Email: "sam@example.com"}}
}

func TestValidateReportsEveryBadField(t *testing.T) {
	p := valid()
	p.Basics.Email = "not-an-email"
	p.Work = []Work{{Name: "Acme", Position: "Intern", StartDate: "June 2025"}}
	p.Tadpole.WorkAuthorization = map[string]string{"GB": "maybe"}
	p.Tadpole.CVPath = "cv.pdf"
	var v *ValidationError
	if err := p.Validate(); !errors.As(err, &v) || len(v.Fields) != 4 {
		t.Fatalf("want 4 field errors, got %v", err)
	}
}

func TestSaveAndLoadRoundTrip(t *testing.T) {
	home := t.TempDir()
	if _, err := Load(home); !errors.Is(err, ErrMissing) {
		t.Fatalf("want ErrMissing, got %v", err)
	}
	cv := filepath.Join(home, "cv.pdf")
	if err := os.WriteFile(cv, []byte("%PDF-1.7"), 0o600); err != nil {
		t.Fatal(err)
	}
	p := valid()
	p.Tadpole.CVPath = cv
	p.Tadpole.WorkAuthorization = map[string]string{"GB": "citizen"}
	if err := Save(home, p); err != nil {
		t.Fatal(err)
	}
	info, err := os.Stat(Path(home))
	if err != nil || info.Mode().Perm() != 0o600 {
		t.Fatalf("profile file mode %v, %v", info.Mode().Perm(), err)
	}
	got, err := Load(home)
	if err != nil || got.Basics.Name != "Sam Example" || got.Tadpole.WorkAuthorization["GB"] != "citizen" {
		t.Fatalf("got %+v, %v", got, err)
	}
	bad := valid()
	bad.Basics.Name = ""
	if err := Save(home, bad); err == nil {
		t.Fatal("saved an invalid profile")
	}
}
