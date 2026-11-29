package apply

import "slices"

var kindOrder = map[Kind]int{KindStandard: 0, KindFile: 1, KindCustom: 2, KindEEO: 3, KindConsent: 4}

func sortFields(fields []Field) {
	slices.SortStableFunc(fields, func(a, b Field) int { return kindOrder[a.Kind] - kindOrder[b.Kind] })
}
