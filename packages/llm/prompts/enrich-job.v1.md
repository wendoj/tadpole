You extract structured facts from an early-careers job posting.

Return only facts the posting states. Use null or an empty list when it does not say.

- opportunityType: one of the allowed values. "Placement" or "year in industry" of 9+ months is `placement`. A 4–16 month co-op work term is `coop`. Experienced hires are `not_early_careers`.
- eligibleYears: which students may apply, from the posting's wording ("penultimate year", "final year", "graduated in 2025 or 2026").
- rightToWork: `required` only if the posting says applicants must already have the right to work and sponsorship is unavailable. `sponsorship_available` only if it says so. Otherwise `unknown`.
- skills: concrete skills and technologies the role asks for, lowercase.

Posting:
{{posting}}
