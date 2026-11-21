package normalize

import (
	"crypto/sha256"
	"encoding/hex"
	"hash/fnv"
	"math/bits"
	"regexp"
	"slices"
	"strings"
)

var nonWord = regexp.MustCompile(`[^\p{L}\p{N}]+`)

func normText(s string) string {
	return strings.TrimSpace(nonWord.ReplaceAllString(strings.ToLower(s), " "))
}

func sha(s string) string {
	sum := sha256.Sum256([]byte(s))
	return hex.EncodeToString(sum[:])
}

// DedupKey identifies the same role at the same company and posted location. It uses the
// location text rather than place ids, which are only country-level outside the UK.
func DedupKey(companyID, title string, locationsRaw []string) string {
	locs := make([]string, 0, len(locationsRaw))
	for _, l := range locationsRaw {
		if n := normText(l); n != "" && !slices.Contains(locs, n) {
			locs = append(locs, n)
		}
	}
	slices.Sort(locs)
	return sha(companyID + "|" + normText(title) + "|" + strings.Join(locs, ";"))
}

// ContentHash keys the enrichment cache and detects edits.
func ContentHash(descriptionMD string) string { return sha(descriptionMD) }

// SimHash is a 64-bit SimHash over word 3-shingles. Returned as int64 because
// the column is a Postgres bigint; only the bit pattern matters.
func SimHash(text string) int64 {
	words := strings.Fields(normText(text))
	if len(words) == 0 {
		return 0
	}
	var weights [64]int
	add := func(s string) {
		h := fnv.New64a()
		h.Write([]byte(s))
		v := h.Sum64()
		for i := range 64 {
			if v&(1<<i) != 0 {
				weights[i]++
			} else {
				weights[i]--
			}
		}
	}
	if len(words) < 3 {
		add(strings.Join(words, " "))
	}
	for i := 0; i+3 <= len(words); i++ {
		add(strings.Join(words[i:i+3], " "))
	}
	var out uint64
	for i, w := range weights {
		if w > 0 {
			out |= 1 << i
		}
	}
	return int64(out)
}

func Hamming(a, b int64) int { return bits.OnesCount64(uint64(a ^ b)) }
