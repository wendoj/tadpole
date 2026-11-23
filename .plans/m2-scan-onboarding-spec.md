# M2: Scan onboarding, the pond look, and paid Assist

Status: agreed in the founder interview, ready to build.
Scope: everything a student touches in M2, from the landing page to their first matches. It also covers the payment model, so Assist (M4) has somewhere to go. It sits on top of `docs/SPEC.md`; where the two disagree, this file wins, and `docs/SPEC.md`, `DESIGN.md` and `PRODUCT.md` get updated in the same PR.

## 1. Decisions

| Topic                      | Decision                                                                                                                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Friction                   | As low as possible. Every step that isn't legally or financially required is cut.                                                                                                                                                     |
| Account                    | Delayed for as long as possible. A student can upload a CV and see every match without an account.                                                                                                                                    |
| Anonymous data             | An anonymous CV and everything derived from it is kept for 7 days, then deleted completely. Nothing is kept, not even a "your matches expired" marker.                                                                                |
| Age                        | An "I'm 18 or over" checkbox **before the CV upload**, because the CV goes to Gemini before any account exists. Unticked means no upload and no account, and nothing is stored.                                                       |
| Profile review             | The student confirms only the four fields that filter matches: year of study, graduation year, right to work, and location preferences. Everything else can be edited later.                                                          |
| First match                | Onboarding ends on one loud statement card (the best match and its "why you"), then the quiet matches list. This is the one deliberate loud screen inside the app.                                                                    |
| No matches                 | An honest coverage empty state with a notify-me option. The sector is asked before the CV upload, so students in sectors we don't cover yet are told up front.                                                                        |
| Reasons                    | Matches appear as soon as they're ranked by embeddings. The top 20 are reranked by the LLM, and reasons fill in as they arrive.                                                                                                       |
| Mark as applied            | After a student clicks through to an employer, tadpole asks once, on their next visit, "Did you apply to X?". The prompt can be dismissed.                                                                                            |
| What makes someone sign up | Only saving a role or turning on alerts. All matches stay visible without an account.                                                                                                                                                 |
| Abuse control              | Turnstile in its invisible mode on the CV upload, plus a limit of 3 CV uploads per IP per day.                                                                                                                                        |
| Anonymous to account       | At signup, the anonymous CV, profile and matches move to the new account, and the 7-day deletion is cancelled.                                                                                                                        |
| Payment                    | Scan is free forever. Assist is a 7-day trial that needs a card, then about £6 a month. Monthly only at launch, through Stripe.                                                                                                       |
| Trial start                | The trial starts when the student first clicks "Write my cover letter", not at signup.                                                                                                                                                |
| Look                       | Aria's technique, in tadpole's world, on the landing page: a dithered pixel pond that goes from morning to night as you scroll. In the app, only the deadline clock chip and dithered pond tiles in empty states and loading screens. |
| Dark mode                  | Not at launch.                                                                                                                                                                                                                        |
| Launch gate                | Public signups open only when Workday employers are crawled and checked, an AWS budget alert is on for Bedrock, the privacy notice is live, and export and delete work. Before that, a private beta for friends, with their consent.  |

## 2. User flow

```
Landing (pond, day → night)
  └─ "Find my matches" (lime, the one go)
      1. Start          sector pick · "I'm 18 or over" checkbox · drop CV (invisible Turnstile)
      2. Reading        pond tile with the mascot, honest progress ("Reading your CV", "Finding roles")
      3. Confirm four   year of study · graduation year · right to work · locations
      4. Your first     one loud statement card: best match, why you, deadline
      5. Matches        quiet list; reasons fill in for the top 20
           ├─ Save / Turn on alerts  → sign up (Google or magic link); data moves to the account
           ├─ Apply on employer site → next visit: "Did you apply to X?" (once, dismissible)
           └─ "Write my cover letter" (M4) → Stripe Checkout, 7-day trial with a card
```

### 2.1 Start (one screen)

- **Sector pick**: chips for Tech, Quant and trading, Finance and banking, Consulting, Other. Several can be picked. Coverage is read from `companies.sectors` for live employers, so the copy never claims more than we have.
  - If every picked sector has little or no coverage, show before the upload: "We cover tech and quant employers today. Banks and the Big 4 are coming." The student can still continue or pick "Tell me when".
- **Checkbox**: "I'm 18 or over". It isn't pre-ticked. The upload area stays disabled until it's ticked, and the reason sits next to it: "tadpole is for students aged 18 and over."
- **CV drop zone**: PDF only, checked by magic bytes, 5 MB at most. A scanned PDF with no text layer gets "This looks like a scan. Upload a PDF exported from Word or Google Docs."
- Invisible Turnstile runs on submit. A failed check falls back to Turnstile's visible challenge, never a dead end.

### 2.2 Reading

- `profile_build` runs straight away. Targets (to be measured, not promised in copy): parse under 10 s, first ranked matches under 15 s.
- The page polls a status endpoint (or uses SSE). Each step is shown in the past tense when it finishes: "Read your CV", "Found 34 roles that fit".
- A dithered pond tile with the mascot. The mascot never appears on the CV or profile surfaces themselves (`PRODUCT.md`), only on this loading screen.

### 2.3 Confirm four

- The four filter fields, pre-filled from parsing, each with "From your CV: …" showing the line it came from.
- Right to work is a plain choice per target country (spec §4 `WorkAuth`), linking to GOV.UK. It never gives advice.
- One ink primary button, "Show my matches", which sets `profiles.confirmed_at`.

### 2.4 Your first match

- One loud statement card on an ultramarine field: type chip, role, employer, "why you" with a leader line to a CV line, deadline on the time ruler.
- If the rerank hasn't finished, the card shows the embedding-ranked best match, and its reason fades in when it arrives. The card never waits on the LLM.
- A single action, "See all matches", goes to the list.

### 2.5 Matches

- The quiet register from `DESIGN.md`. All matches are visible without an account.
- Rows ranked by embeddings appear first. The top 20 by hybrid score are reranked. Their reasons fill in, and a row may move once its LLM score arrives (animated, respecting reduced motion).
- Save and the alerts toggle sit on every row and in the header. Clicking either without an account opens signup inline, and the action completes after signup.
- No matches: a pond tile with the mascot, "Nothing fits yet in [sectors]", what we cover today, and "Email me when there's a match" (which is signup with alerts turned on).

### 2.6 Applied prompt

- Clicking "Apply on [employer]" records an `apply_clicked` event, with no application row yet.
- On the next visit (a new session, or 6 hours later), a single banner: "Did you apply to [role] at [employer]?" with Yes / Not yet / dismiss. Yes creates `applications(mode='manual', status='submitted')`. Not yet and dismiss mean we never ask about that role again.

## 3. Accounts, anonymous users and retention

### 3.1 Anonymous users are real `user` rows

Use Better Auth's anonymous plugin. The first CV upload creates a `user` with `is_anonymous = true` and a session cookie, so every existing foreign key and cascade (spec §3.5) works unchanged. Check at build time that the plugin's link step works with our Drizzle adapter.

- Signing up with Google or a magic link links the anonymous user: their data moves to the real user, then the anonymous row is deleted. Implement this with the plugin's `onLinkAccount` hook. It moves the `cv_files`, `profiles`, `matches`, `rerank_cache`, `match_feedback` and `saved_jobs` rows in one transaction.
- If the email already has an account, link into that account. Its own profile wins, and the anonymous CV is kept as an extra `cv_files` row the student can switch to.

### 3.2 Schema additions

```sql
ALTER TABLE "user" ADD COLUMN is_anonymous boolean NOT NULL DEFAULT false;
ALTER TABLE "user" ADD COLUMN age_confirmed_at timestamptz;      -- set at the 18+ checkbox; NOT NULL enforced in app before any upload
ALTER TABLE "user" ADD COLUMN last_active_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX user_anon_created_idx ON "user" (created_at) WHERE is_anonymous;

CREATE TABLE upload_limits (                                     -- 3 CVs per IP per day
  day date NOT NULL,
  ip_hash text NOT NULL,                                         -- HMAC(ip, daily key); raw IPs are never stored
  count smallint NOT NULL DEFAULT 0,
  PRIMARY KEY (day, ip_hash)
);

CREATE TABLE apply_clicks (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  job_id text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  clicked_at timestamptz NOT NULL DEFAULT now(),
  prompt_state text NOT NULL DEFAULT 'pending' CHECK (prompt_state IN ('pending','yes','not_yet','dismissed')),
  PRIMARY KEY (user_id, job_id)
);

CREATE TABLE subscriptions (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL UNIQUE,
  stripe_subscription_id text UNIQUE,
  status text NOT NULL CHECK (status IN ('trialing','active','past_due','canceled','incomplete','unpaid')),
  trial_end timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE stripe_events (                                     -- webhook idempotency
  id text PRIMARY KEY,
  type text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
```
`upload_limits` rows older than 2 days and `stripe_events` older than 90 days are deleted by `retention_sweep`. Anonymous users can't subscribe: Checkout requires an account.

### 3.3 Retention

- **Anonymous users:** `retention_sweep` deletes `user WHERE is_anonymous AND created_at < now() - interval '7 days'`. The cascade removes every row. The sweep deletes their R2 objects first. The browser cookie then points at nothing, and the next visit starts fresh, with no message about the old data.
- **Accounts:** unchanged from spec §10, plus deletion after 12 months of inactivity with a warning email 30 days before (`last_active_at`).
- **Anonymous CVs go only to the billing-enabled `cv` Gemini project,** like every other CV, after `redactCv`.

## 4. Payment

### 4.1 Model

- **Scan (free):** matches, reasons for the top 20, deadlines, saving, alerts and the daily digest.
- **Assist (£6 a month, monthly only at launch):** grounded cover letters, tailored CVs and answer sheets (M4). There are no free Assist uses. Instead there's a 7-day trial that needs a card.
- No season pass until there's usage data. Before setting the price, check Trackr Premium's current price.

### 4.2 Trial

- It starts when the student first clicks "Write my cover letter". If they're anonymous, they sign up first.
- Use Stripe Checkout in subscription mode with `subscription_data.trial_period_days = 7` and `payment_method_collection = 'always'`. Copy says "Card", never "Credit card", because debit cards work.
- During the trial, the Assist header shows "Trial ends [date]. Cancel any time in Settings."
- Stripe sends `customer.subscription.trial_will_end` 3 days before the trial ends. Use it to send a Resend email with the end date, the price and a one-click cancel link. This adjusts the interview's "2 days" to Stripe's built-in 3-day event.
- Cancelling goes through the Stripe customer portal, one click from Settings. Assist still works until the end of the trial or paid period.
- The UK subscription rules in the Digital Markets, Competition and Consumers Act 2024 (reminders, easy exit) are followed from day one. Check the dates they come into force on GOV.UK before launch.

### 4.3 Implementation

- `apps/web` route handlers: `POST /api/billing/checkout`, `POST /api/billing/portal`, and `POST /api/stripe/webhook`, which checks the signature with `STRIPE_WEBHOOK_SECRET`, deduplicates through `stripe_events` and updates `subscriptions`.
- Entitlement: `hasAssist(user) = subscriptions.status IN ('trialing','active')`, checked on the server for every Assist action.
- New env vars: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ASSIST_MONTHLY`. Test mode until the launch gate.
- Tax: not VAT-registered while turnover is under the UK threshold (check the current figure on GOV.UK). Revisit at M8, when a merchant of record (Paddle or Lemon Squeezy) would handle US and Canadian sales tax.

### 4.4 Cost guard

Each anonymous visitor costs one CV parse plus one top-20 rerank on Flash-Lite. Turnstile and the 3-uploads-per-IP limit cap abuse. The `cv` project's spend cap is the hard backstop. When it's hit, uploads queue and the student sees "We're busy, your matches will be ready shortly" instead of an error.

## 5. The pond look

Measured from joinariapp.com with Playwright (1440×900 and 390×844 screenshots, computed styles). It uses:

- one fixed full-screen `<canvas>` drawn at 480×300 and stretched with `image-rendering: crisp-edges`
- a scroll-driven time of day: day, dusk, night with stars and a moon
- a mono clock chip in the bottom-left corner
- Geist 600 at 216px with about -4% tracking for the hero, and section heads at about 78px
- dot-matrix outline text on the second line of some headlines
- a floating translucent pill nav
- white pill primary buttons, outlined ghost pill secondaries
- small mono `COMING` tags

### 5.1 What tadpole takes, in its own world

- **Pond canvas (landing only):** a fixed canvas, 480×270 on desktop and 240×420 on mobile, upscaled with `crisp-edges`. It uses ordered (Bayer 4×4) dithering over a palette taken from `DESIGN.md`: paper, sky tint, ultramarine, ultramarine-deep, ink, and lime for the sun. The scene is a pond seen from the side: the sky, the water line, reeds, and the mascot swimming beneath.
- **Time of day:** scroll progress maps to one day of application season, morning to night. Morning is "roles open"; night shows stars over the water.
- **The clock chip means something.** It shows the soonest real UK deadline we've crawled, labelled honestly, for example "Next UK deadline we've found: Optiver, Software Engineer Internship, closes 28 Nov". It comes from `min(closes_at)` over open, non-duplicate UK early-careers jobs and is cached for 10 minutes. If there's no known deadline, the chip is hidden, never invented (`PRODUCT.md` no-invention rule).
- **Display type stays Gabarito 800,** the brand voice, at Aria's scale (`display` up to about 12rem on the hero). The dot-matrix treatment can be used on the second line of the hero and of one closing statement, as an SVG dot-pattern mask over the text, which keeps it real text for screen readers.
- **Nav:** a floating paper pill at 80% opacity with backdrop blur and a 1px ring at 10% ink, landing only. The single lime "Find my matches" action is the one go.
- **Section copy borrowed from Aria's structure:**
  - a two-column "Stays with you / What employers see" privacy block split by a 1px rule with a dot. Employers see only what the student submits themselves.
  - a "Everything tadpole does" catalogue where anything unbuilt carries a `coming` tag. The tag is set in sentence case, keeping `DESIGN.md`'s no-all-caps rule.
  - one plain caveat line under each feature.

### 5.2 In the quiet app

- **Deadline clock chip** in the app header, showing _your_ next deadline: "Your next deadline: [role], in 3 days". It links to the role. Anonymous visitors see it too. With no saved or matched deadline, it falls back to the soonest matched role.
- **Pond tiles:** a small static dithered pond (no scroll animation) in empty states and loading screens only, with the mascot. Never on CV, profile, applications or billing screens.
- Everything else stays as `DESIGN.md` says: paper, ink, Geist, the statement card and time ruler.

### 5.3 Performance and accessibility

- Under `prefers-reduced-motion`, or when `navigator.hardwareConcurrency <= 4`, or on a slow connection (`navigator.connection.saveData`), show one static morning frame and don't animate.
- The canvas redraws only on scroll (`requestAnimationFrame`, one frame per scroll event at most), and stops while it's off screen or the tab is hidden.
- Every bit of text sits above the canvas with contrast of 4.5:1 or better against the brightest dithered pixel it can overlap. Measure this on the night and noon frames.
- The page is fully usable with JavaScript off, as plain sections on a paper background.
- Target budget: the canvas script is under 15 KB gzipped, LCP is the hero text, and CLS is 0.

### 5.4 Design doc updates

Add a "Pond" section to `DESIGN.md` covering the canvas, palette, dithering, time-of-day mapping and clock chip, and list these deliberate exceptions:

- texture and translucency on the landing nav
- the loud first-match screen inside the app

The flat-colour rule still holds everywhere else: dithering is a pattern of solid colours, not a gradient.

## 6. Build order (each step ends tested and committed)

1. **Auth base.** Better Auth with Google, magic link and the anonymous plugin; schema from §3.2; `age_confirmed_at`, required before upload; linking with the data move and its tests.
2. **CV upload.** Start screen (sector, 18+, drop zone); magic-byte and size checks; invisible Turnstile; IP limit; R2 or fs storage.
3. **`profile_build`.** `unpdf` text, scan detection, `redactCv`, `cv` client parse into `Profile`, item ids, `yearOfStudy` derivation, status endpoint.
4. **Confirm four** and `confirmed_at`, profile embedding (`embedQuery`), `match_user` enqueue.
5. **`match_user` and `match_job`.** Funnel SQL (spec §7.2) at 384 dims, hybrid score, matches rows. Rerank of the top 20 via the `cv` client into `rerank_cache` and `matches.reasons`.
6. **First match card and matches list,** with reasons filling in, save and alerts that open signup, and the coverage empty state.
7. **Applied prompt.**
8. **Retention.** 7-day anonymous purge with R2 cleanup, inactivity warning and deletion, `upload_limits` cleanup.
9. **Landing pond.** Canvas, time of day, clock chip from real data, reduced-motion frame, privacy block, catalogue.
10. **Stripe.** Checkout trial, webhook with idempotency, portal, `hasAssist`, trial-ending email. Test mode only, and Assist itself arrives in M4.
11. **Export and delete** in Settings (spec §10), covering subscriptions (cancel in Stripe first).
12. **Workday ingestion** (spec §5.5) and the UK spring-week employers.
13. **Private beta** for friends, then the launch gate.

### 6.1 Build status

| Step                    | State                                                                                                                                                                                                                                                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Auth base            | Done. Better Auth with anonymous users, magic link and Google; linking moves data (`packages/db/src/link.ts`).                                                                                                                                                                                                                                |
| 2. CV upload            | Done. `/api/cv` with the 18+ check, Turnstile, a 3-per-IP daily limit and magic-byte checks.                                                                                                                                                                                                                                                  |
| 3. `profile_build`      | Done. A test checks the fixture CV's identifiers never reach the model.                                                                                                                                                                                                                                                                       |
| 4. Confirm four         | Done.                                                                                                                                                                                                                                                                                                                                         |
| 5. Matching             | Done. `match_user`, `match_job`, top-20 rerank with a cache.                                                                                                                                                                                                                                                                                  |
| 6. First match and list | Done. Walked through in Playwright at 1280 and 390 px with `scripts/fake-llm.ts`.                                                                                                                                                                                                                                                             |
| 7. Applied prompt       | Done (`/go/[jobId]` records the click).                                                                                                                                                                                                                                                                                                       |
| 8. Retention            | Done. 7-day anonymous purge, 11-month warning, 12-month deletion, data pruning.                                                                                                                                                                                                                                                               |
| 9. Landing pond         | Done. The landing clock chip was removed at the founder's request; the in-app deadline chip stays. The catalogue and privacy-block sections from §5.1 are not built yet.                                                                                                                                                                      |
| 10. Stripe              | Done in test mode. Nothing calls checkout until Assist (M4) exists.                                                                                                                                                                                                                                                                           |
| 11. Export and delete   | Done.                                                                                                                                                                                                                                                                                                                                         |
| 12. Workday             | Done. The earlier 429s came from Cloudflare rejecting Node's `fetch`, not from rate limits; the discovery script now uses `node:https`. 20 of 30 candidates answered, and the 13 in tadpole's sectors are seeded with BlackRock. Detail requests are limited to early-careers titles so a crawl fits the shared budget (`CRAWL_WORKDAY_RPS`). |
| 13. Privacy and terms   | Done: `/privacy` and `/terms`, linked from the upload form and the landing footer.                                                                                                                                                                                                                                                            |
| 14. Private beta        | Not started; needs the deploy (`infra/dokploy.md`).                                                                                                                                                                                                                                                                                           |

## 7. Launch gate (all required before public signups)

- [ ] Workday employers crawled and checked; coverage copy matches `companies.sectors`
- [x] AWS budget alert on usage before credits (`tadpole-usage-before-credits`, $20 a month)
- [ ] Privacy notice live (written at `/privacy`; live once deployed): AWS Bedrock named as a processor, CVs not used for training, the 7-day anonymous rule, the 12-month inactivity rule, Stripe named as a processor
- [ ] Export and delete working, including R2 objects and Stripe cancellation
- [ ] Stripe in live mode, with trial reminder emails tested end to end
- [ ] ICO data protection fee checked and paid if it applies
- [ ] The private beta ran with consent recorded

## 8. Acceptance checks

- A visitor can go from landing to seeing matches without creating an account. The only things required are the 18+ checkbox and a PDF.
- With the 18+ box unticked, no request reaches the upload endpoint, and nothing is written.
- A 4th upload from one IP on one day is refused politely, and nothing is sent to Gemini.
- Matches render before any LLM reason exists. Reasons appear for the top 20 without a reload.
- Signing up from "Save" keeps the same CV, profile and matches. A test shows no anonymous rows remain afterwards.
- An anonymous user aged 7 days and 1 minute has no rows and no R2 objects left.
- The landing clock chip shows a real crawled deadline or is hidden. A test with an empty database hides it.
- With reduced motion on, the landing page shows one static frame and no `requestAnimationFrame` loop runs.
- The Stripe webhook is idempotent: the same event delivered twice changes `subscriptions` once.
- `hasAssist` is false for `canceled`, `past_due` and `unpaid`, and true for `trialing` and `active`.

## 9. To check during the build

- Better Auth's anonymous plugin: the `onLinkAccount` behaviour and the columns it adds with the Drizzle adapter.
- When the DMCC Act 2024 subscription rules come into force, and the current UK VAT registration threshold (GOV.UK).
- Trackr Premium's current price, before fixing £6.
- Gemini free-tier rate limits while enriching the queued jobs during development.
