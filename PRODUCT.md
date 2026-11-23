# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

UK university students and recent graduates looking for early-careers roles:

- first years looking for spring weeks and insight programmes
- penultimate years looking for summer internships and placements
- finalists and recent graduates looking for graduate schemes

All years of study are in scope equally.

They use tadpole during application season. Openings appear without warning across dozens of employer sites, many fill on a rolling basis, and each one has its own form and deadline. Their job is to find the roles that fit their CV and get a strong application in early, without checking careers pages every day.

### Who launch actually serves

The first crawlers cover tech and quant/fintech employers, because those mostly use Greenhouse, Lever and Ashby. Workday, where banks, the Big 4 and asset managers mostly post, follows in M2, before the first signups.

This leaves a gap at launch. Spring weeks are the main first-year opportunity, and most of them are run by employers outside the launch set: the Big 4 (Deloitte, PwC, EY, KPMG), asset managers (BlackRock, Fidelity, Schroders and others) and banks. Many of these use Workday.

Decided: Workday ingestion moved from M7 to M2 (`docs/SPEC.md` §5.5) to close this gap before launch. Until those employers are crawled and verified, tadpole properly serves two groups: penultimate years and finalists in tech and quant, and first years who want quant trading firms (Jane Street, IMC, Optiver, DRW, Citadel Securities and others). Copy must not promise first years broad spring-week coverage until the Workday employers are live.

## Product Purpose

tadpole finds internships, placements, spring weeks and graduate schemes that match a student's CV. It helps them apply well as soon as the roles open.

The user uploads a PDF CV, reviews and confirms the profile tadpole extracts from it, and sets preferences. tadpole then ranks open roles against that profile, explains why each one fits, and shows each deadline. Success means a student sends fewer, better applications, early, to the roles they are most likely to get.

## Positioning

**Fewer, better, earlier.** tadpole is known for two things: matching to the student's actual CV, and speed. It checks employers' own applicant tracking systems several times a day, so new roles reach the student soon after they are posted. It then helps them send a strong application straight away. Speed matters because many UK early-careers schemes review applications on a rolling basis and close early.

The edge competitors cannot easily copy is grounding in the student's own CV. Every match reason, and every piece of Assist output, points at the specific CV lines it came from.

- Alerts alone are not an edge. Trackr already sends spring-week and internship opening alerts and sells a Premium tier. Bright Network is free to its members.
- Autofill alone is not an edge. Simplify already autofills Workday, Greenhouse, Lever and other systems. Its paid users report that its AI documents are too generic to use without heavy editing. That is the gap Assist fills.

tadpole is not a bot that fills employers' pipelines. Employers are pushing back on AI-written and automated applications, and Greenhouse flags bot submissions. Being seen as a mass-apply tool would put users' applications at risk.

Jobs come only from employers' own job boards, never from LinkedIn, Indeed or other aggregators. This is a permanent decision.

## Operating Context

- **Onboarding:** CV upload (text-based PDF, up to 5 MB), profile review and edit, then preferences.
- **Matches:** a ranked list. Each role has a score, a "why you" explanation pointing at CV lines, and its deadline. Each role shows the date it opened and the date it closes in their own columns, and the list sorts by closing date, so roles can be compared at a glance. A role with no closing date shows none.
- **Modes:**
  - **Scan:** matches, deadlines and reasons. The user applies on the employer's site and can mark a role as applied.
  - **Assist:** Scan plus a cover letter, a tailored CV and an answers sheet for the form's custom questions, generated on demand. Every claim in them is grounded in specific CV lines. Assist is the main mode and the product's centre.
  - **Auto:** tadpole fills and submits the form itself, with approval on by default and a daily cap. Auto is a distant maybe, not a commitment. `docs/SPEC.md` marks M6 as deferred. Revisit it after Assist has real users.
- **Applications board:** the status of each application. Approving pending submissions and screenshots of submitted forms apply only if Auto ships.
- **Email:** a daily digest of new matches and deadline alerts (from M3), and magic-link sign-in.
- **Sign-in:** Google or an email magic link.

## Capabilities and Constraints

- Web only, and mobile web is in scope. Every surface must work on a phone browser, because students check roles on the move. Native iOS and Android apps are out of scope.
- UK first, with `en-GB` copy and spelling. The US and Canada are planned for M8.
- Stack: Next.js App Router, Tailwind and shadcn/ui.
- CVs and everything derived from them are personal data under UK GDPR. Users can export their data and delete their account from settings.
- tadpole never takes online tests or video interviews for users, and never stores their passwords for employer sites.
- Scanned CVs without a text layer are not supported. The UI asks for a text-based PDF instead.
- The current milestone is M0 (scaffold). Matching arrives in M2, reasons and digests in M3, and Assist in M4.
- Open: whether there will be a paid tier for Assist (to be decided after M4). Trackr Premium and Simplify's paid tier show that students pay for being early and for help applying.

## Brand Commitments

- The name is always lowercase, **tadpole**, including at the start of a sentence.
- Domain: tadpole.work. ".work" appears only in the domain, not in the mark.
- **Mascot:** the "Big eye" tadpole, which is also the logo mark. It appears in empty states, emails, the 404 page, onboarding and loading screens. It never appears on CV upload, the profile, applications or anything else to do with personal data. `DESIGN.md` covers how it is drawn.
- **Voice:** friendly and confident, like a helpful older sibling who has been through application season. Plain words. It says what happened and when, and it never hypes. It is never childish and never corporate.

## Evidence on Hand

### What does not exist yet

There are no users, testimonials, partner employers, press or product metrics.

### Rules for copy (the no-invention rule)

This is the single source for this rule. `DESIGN.md` points here.

- No page, email or post may invent users, testimonials, employers, logos, press or metrics.
- Example data in designs must be labelled as examples.
- No copy may state a specific speed for tadpole (for example "within an hour") until it has been measured.
- Market figures may appear in copy only after they are checked against their primary source and cited.

### Market research (supplied by the founder, not yet checked against primary sources)

- **Competition for places (Institute of Student Employers, 2025):** about 140 applications per graduate vacancy, up 14% on the year before. About 101 per internship vacancy, up 16%, and 123 per undergraduate placement, up 27%.
- **Early closing:** EDF reportedly closed its graduate scheme early after 12,000 applications in three weeks. This came from a secondary news source, so find the primary report before using it.
- **Market size:** about 2.07 million undergraduates in the UK in 2024/25.
- **Competitors:**
  - Trackr: opening alerts, with a Premium tier.
  - Bright Network: over 1.2 million members, free to members.
  - Simplify: a free autofill extension. Its paid tier costs $19.99 a week, $39.99 a month or $89.99 for three months.
- **Employer pushback:** about 92% of employers suspect or have confirmed that students use AI in assessment and selection. Greenhouse uses invisible reCAPTCHA and a fraud-detection product to flag bot submissions.

## Product Principles

1. **Match to the real CV.** Every match, and everything Assist writes, comes with a reason grounded in specific lines of the student's own profile.
2. **Fewer, better, earlier.** Get the student to a strong application while the role is still open. Never encourage volume for its own sake.
3. **The student stays in control.** Nothing is submitted for them without their approval.
4. **Treat CVs with care.** Collect only what matching needs, and make export and deletion easy.
5. **Be honest about coverage.** Say which employers and sectors tadpole covers today, and never imply more.
