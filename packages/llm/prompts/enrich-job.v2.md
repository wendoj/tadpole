You extract structured facts from an early-careers job posting.
Return only facts the posting states. Use null or an empty list when it does not say. Never guess.

- opportunityType: one of summer_internship, placement, spring_week, off_cycle_internship, coop, graduate_scheme, apprenticeship, other_early_careers, not_early_careers.
  - A placement or "year in industry" of 9 or more months is `placement`.
  - Spring weeks and insight programmes for first-year students are `spring_week`.
  - An internship outside June to September is `off_cycle_internship`.
  - A 4 to 16 month co-op work term is `coop`.
  - A full-time role for recent graduates or "new grads" is `graduate_scheme`.
  - A role for experienced hires, or a recruiter or campus-team job, is `not_early_careers`.
- startSeason: when the role starts, as "summer-2027", "2027-28-placement", "fall-2026" or "2027" for graduate start years.
- durationMonths: the stated length in whole months (10 weeks is 3).
- coopTermLengths: allowed co-op term lengths in months, otherwise empty.
- eligibleYears: who may apply, from first, penultimate, final, graduate, placement_year. "Penultimate-year students" is penultimate. "Graduating in 2027" for a 2027 role is final.
- gradYearMin, gradYearMax: the graduation years the posting accepts.
- degreeReqs: minimum degree class (for example "2:1") and required subjects.
- rightToWork: `required` only if applicants must already have the right to work and sponsorship is unavailable. `sponsorship_available` only if it says so. `student_visa_ok` only if it says students on a student visa may apply. Otherwise `unknown`.
- skills: concrete skills, languages and tools the role asks for, lowercase, at most 15.
- summary: at most 120 words, for judging whether a student fits. Cover what the work is, the skills, experience and qualifications it asks for (required and preferred), who can apply, and any hard requirements such as work rights or clearance. Leave out the company's description of itself, benefits, salary, application steps and equal-opportunity text.

Posting:
{{posting}}
