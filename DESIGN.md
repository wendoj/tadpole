---
name: tadpole
description: Roles that fit your CV, the day they open.
colors:
  ultramarine: "#2B3BFF"
  ultramarine-deep: "#1C27C9"
  ultramarine-pale: "#DADEFF"
  lime: "#D4F24A"
  ink: "#0E1030"
  paper: "#FAFAF7"
  white: "#FFFFFF"
  shell: "#F1F1EE"
  line: "#E3E3EA"
  text-2: "#575A73"
  text-3: "#6E7089"
  chip-coral: "#FF6B4A"
  chip-sky: "#7CC4FF"
  chip-lilac: "#B9A6FF"
  chip-mint: "#7BE0B0"
  coral-tint: "#FFE4DC"
  sky-tint: "#DDEFFF"
  lilac-tint: "#ECE6FF"
  mint-tint: "#DDF6EA"
  coral-deep: "#A8341A"
  sky-deep: "#1F5F99"
  lilac-deep: "#5B45B0"
  mint-deep: "#19704C"
  ok: "#1A7640"
  ok-tint: "#E6F4EA"
  warn: "#8A5A00"
  warn-tint: "#FBF0D9"
  fail: "#B23C29"
  fail-tint: "#FBE9E5"
typography:
  display:
    fontFamily: "Instrument Serif, ui-serif, Georgia, serif"
    fontSize: "clamp(3.25rem, 7vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.94
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Instrument Serif, ui-serif, Georgia, serif"
    fontSize: "clamp(2.5rem, 4.6vw, 4rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Instrument Serif, ui-serif, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  statement:
    fontFamily: "Instrument Serif, ui-serif, Georgia, serif"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  card-title:
    fontFamily: "Instrument Serif, ui-serif, Georgia, serif"
    fontSize: "1.625rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  heading:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.01em"
  caption:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.35
  data:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  tag: "2px"
  panel: "4px"
  shell: "6px"
  card: "8px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "16": "64px"
  "24": "96px"
components:
  button-go:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    height: "48px"
    padding: "0 24px"
  button-go-hover:
    backgroundColor: "{colors.ultramarine-deep}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
  button-light-hover:
    backgroundColor: "{colors.ultramarine-pale}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    height: "36px"
    padding: "0 16px"
  button-confirm:
    backgroundColor: "{colors.ok}"
    textColor: "{colors.white}"
    rounded: "{rounded.tag}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tag}"
  type-chip:
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    height: "24px"
    padding: "0 10px"
  mode-switch:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.panel}"
    height: "32px"
    padding: "3px"
  art-card:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "32px"
  app-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "16px"
---

# Design System: tadpole

The world is called **Painted pond**. Old paintings, dithered into ultramarine, hold the real product UI. It combines two references the founder picked: Orbit (halftone ultramarine, a classical figure, ink and paper buttons) and Qredible (a blue sky, a serif headline, product UI floating over a landscape).

The app's dashboard and controls started from BoardUI's free MIT components (sidebar, stat cards, switch, checkbox card, file upload), rebuilt on native elements with tadpole tokens instead of copied. Measured reports of both references are in `docs/design/taste/`.

Product truth lives in `PRODUCT.md`: the voice, where the mascot can appear, and the no-invention rule (no invented users, testimonials, logos, metrics or speed figures). This file covers how things look. The landing page's direction contract is in `apps/web/.impeccable/surfaces/src-app-page-tsx.md`.

There are two registers:

- **Loud (Persuade):** the landing page, emails, social posts and empty states. Ultramarine and dithered paintings fill whole regions. Serif headlines run at display size. Example product UI floats on top, always labelled "Example".
- **Quiet (Operate):** onboarding, matches, applications and settings. Paper and ink, with colour only where it means something. Page titles are serif. Everything else is Geist. There is one primary action per group.

## Colors

- **Ultramarine** `#2B3BFF` is the brand field. On quiet surfaces it is used only for links, the focus ring, the selected navigation item and the selected mode. **Ultramarine-deep** `#1C27C9` is used for the footer bar and the go button's hover.
- **Ink** `#0E1030` is used for text and for the go button. Pure black is never used.
- **Paper** `#FAFAF7` is the page ground and the light button. White is used for app panels, and shell and line for structure.
- **Lime** `#D4F24A` is not a button colour. It is only used to highlight the CV line a reason points at, for the focus ring on brand surfaces and for text selection.
- **Type families** (coral, sky, lilac, mint) are only used for opportunity chips, the swatch and the ruler bars. A vivid chip colour never fills a card.
- **Status:** ok, warn and fail, each with a tint, and always shown as a glyph plus a word.
- **Freshness is brightness:** a chip for a role posted in the last 24 hours is full colour. After that it fades toward shell.

## Typography

- **Instrument Serif** (OFL, weight 400) is used for `display`, `headline`, `title`, `statement` and `card-title`. It is set tight and never bold, and only at 20px or larger.
- **Geist** sets all interface and body text.
- **Geist Mono** is only used for dates, times and the job-board strip, where it reads as data. It is never used for buttons or headings.
- Every time, date, count and score uses tabular numerals.
- Headings use sentence case. There are no eyebrow labels and no all-caps text.

## Layout

- Spacing uses a 4px grid. Loud sections use a 12-column grid: the headline on the left (7 columns) and the lead on the right (5 columns), aligned to the bottom.
- White loud sections sit inside a page frame with 1px side rails (`border-x border-line`), which is Orbit's ruled-page detail.
- Quiet surfaces cap text at 56–68ch and use 32–36px controls.
- **Time ruler:** deadlines share one horizontal axis, and each is also written as text ("Closes 28 Nov, in 16 days").
- **Mobile web is a first-class target.** Grids stack, the floating example card drops below the call to action, the strip hides its label, and the marquee keeps running.

## Imagery

- Imagery is public-domain paintings, never stock photos of graduates.
  - John Constable, "Wivenhoe Park, Essex" (1816): a pond, a meadow and sky.
  - Raphael, "The School of Athens" (1509–11): students.
- **Dithered treatment:** greyscale, then a 4×4 Bayer dither onto a ramp of five brand blues (ink, deep, brand, light, pale), then a nearest-neighbour 2× upscale. It is shown with `.art-pixel` so the pixels stay hard.
- **Colour treatment:** used only for the full-width steps card and the close, where the painting rises out of the ultramarine field (`.art-rise` mask).
- Text on art always sits on a scrim (a brand or ink gradient) so it keeps 4.5:1.
- Every raster is rebuilt by `node apps/web/scripts/dither-art.mjs <source dir>`. The script header names the sources, and the landing footer credits both paintings.
- The mascot rules in `PRODUCT.md` still apply.

## Elevation & Depth

- Depth comes from colour fields, overlap and the art.
- Floating example UI over art may use one soft shadow (`shadow-2xl` at 40% ink) plus a 1px ring at 10% ink.
- Gradients are allowed only as scrims over art and as the close's mask. Nowhere else.

## Shapes

- Corners are small: 2px for buttons and tags, 4px for panels, 6px for shells and 8px for art cards and floating cards.
- Type chips stay as pills, since they are the only rounded shape.
- **Leader lines:** a short 1px ink rule pins a reason to its highlighted CV line.

## Logo

- **Mark:** "Big eye". A round body, a swept tail and a forward-looking eye. The white of the eye is a hole.
- **Wordmark:** lowercase "tadpole", outlined from Gabarito 800 (the font file is no longer loaded; the wordmark is a path).
- **Colours:** ultramarine on paper, or paper on ultramarine.
- **Source files:** `docs/brand/`. In code, use `Mark`, `Wordmark` and `Lockup` from `@/components/brand/mark`.

## Components

- **Buttons:**
  - `go` is ink with paper text. It is the loud primary action, and on ultramarine it reads like Orbit's black button.
  - `light` is paper with ink text. It is the primary action inside an ultramarine field (the hero and the nav).
  - `primary` (ink), `confirm` (green), `secondary` (white with a 1px line) and `secondary-on-brand` are unchanged.
  - Every button has a 2px corner.
  - A pressed button scales to 0.96 over 150ms with `ease-out`, and a disabled or pending one never scales. Under reduced motion the scale is dropped.
- **Art card (landing):** an ink card with 8px corners and a painting behind it. A product UI panel is centred in it, with the serif title and one line of body text at the bottom on an ink scrim.
- **Board strip:** a 44px band under the nav, ruled top and bottom with `line-on-brand`. It holds a label and a marquee of employer names in mono. The marquee moves only under `motion-safe`.
- **Employer grid:** a bordered cell grid of employer names in serif, labelled as boards tadpole checks, never as partners or customers.
- **App shell:** signed-in screens (matches, settings) use `AppShell`.
  - On wide screens: a 256px shell-coloured sidebar with the lockup, nav with a match count, the next deadline, and at the bottom either the account email or, for anonymous users, the "Keep your matches" card (dithered pond, one paper button).
  - On phones: a top bar with icon nav, a "Sign up" button for anonymous users, and a deadline strip.
  - Onboarding (start, reading, confirm, first match) keeps the plain `AppHeader` so nothing competes with the one task.
- **Match board:** `StatTabs` (All, New today, Closing in 7 days, Saved) where each count is also the filter, type chips, then the list. A right rail holds the alerts switch, the "Closing soonest" ruler and the coverage note.
- **Match row (quiet):** the type chip and a "New" badge, the role, the employer and places, the reason, and on the right the fit score and deadline in mono (warn colour under 3 days), Save and an ink "Apply" button.
- **Form controls:** `Input`, `Checkbox` (plain or card), `Switch` for settings that apply straight away, `Badge` for counts. Checked and on states use ultramarine, the only place ultramarine fills a control.
- **Mode switch:** a segmented control with 4px corners. The selected segment is white with an ultramarine dot. Modes are never colour-coded.
- **Receipts:** written in the past tense, naming the mode and the CV lines used.

## Implementation

- **Tokens:** primitives (`--palette-*`) sit in `:root`. Semantic roles sit in `@theme static` in `apps/web/src/app/globals.css`, and product code uses only the semantic utilities. Roles added in this pass:
  - `bg-surface-brand-deep`
  - `bg-action-light`, `bg-action-light-hover`
  - `max-w-hero`
  - `animate-marquee`
  - `.art-pixel`, `.art-rise`
- **Components** live in `apps/web/src/components/ui`, are listed in `registry.json` and are imported from `@/components/ui`.
- **Showcase:** `/preview/components`.
- **Check:** `pnpm --filter @tadpole/web check:ui` fails on raw colours, arbitrary values and visual overrides on registered components.

## Conversion rules

- Proof is live data, never a claim. The landing proof line and the "Open right now" board read real open roles from `getOpenBoard()`. If the data is unavailable they are hidden, not filled with placeholders.
- The landing page's first viewport holds the real CV drop, so the first action needs no extra page.

- One action per screen, and it says what you get: "Find my matches", "See all 49 matches", "Apply".
- Ask for nothing before value. The CV drop works first; the 18+ box sits under it and a held file starts uploading the moment it is ticked.
- The account ask appears only after value is shown (the sidebar card and the phone "Sign up"), and it names the loss: matches are deleted after 7 days.
- Reassurance sits next to the action it reassures (the lock line under the CV drop), not on a separate page.

## Do's and Don'ts

- Do show the mechanism: a match card with a reason and a deadline, labelled as an example.
- Do name employers only as job boards tadpole checks.
- Don't invent social proof: no "Used by N students", customer logos, testimonials or stat rows (`PRODUCT.md`, Evidence on Hand).
- Don't use lime for buttons, monospace for headings, bold serif or eyebrow labels.
- Don't use pure black, or greys without the ink's blue cast.
- Don't use "seamless", "effortless", "dream job" or "unlock".
