---
name: tadpole
description: Roles that fit your CV, the day they open.
colors:
  ultramarine: "#2B3BFF"
  ultramarine-deep: "#1C27C9"
  lime: "#D4F24A"
  lime-deep: "#BFDD2F"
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
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "clamp(3rem, 7.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.4vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  statement:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  card-title:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.025em"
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
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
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
    letterSpacing: "0em"
rounded:
  tag: "6px"
  panel: "12px"
  shell: "16px"
  card: "28px"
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
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "48px"
    padding: "0 24px"
  button-go-hover:
    backgroundColor: "{colors.lime-deep}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "36px"
    padding: "0 16px"
  button-confirm:
    backgroundColor: "{colors.ok}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "36px"
    padding: "0 16px"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "36px"
    padding: "0 16px"
  statement-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  type-chip:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "24px"
    padding: "0 10px"
  mode-switch:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.text-2}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "32px"
    padding: "3px"
  mode-switch-selected:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
  app-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "16px"
---

# Design System: tadpole

Status: direction stage. This file was written from the chosen direction before the first real build, so the brand and logo work have something to build on. After the landing page ships, run `/impeccable document` to replace these values with what the build uses. The landing page (`/`, `apps/web/src/app/(marketing)/page.tsx`) is the first real build. Its direction contract is in `apps/web/.impeccable/surfaces/src-app-page-tsx.md`.

Product truth, including the voice, the mascot's placement and the no-invention rule, lives in `PRODUCT.md`. This file covers how things look.

## Overview

The world is called **Statement cards**. Every new role arrives as one bold card in a solid colour field. The card says why the role is yours and when it closes. It draws on the card programmes UK students already trust and share: challenger-bank cards and year-in-review story slides.

There are two registers, one for each kind of surface:

- **Loud (Persuade):** the landing page, emails, social posts and empty states. Ultramarine owns whole regions, Gabarito sets the headlines, and cards are big and tilted.
- **Quiet (Operate):** onboarding, matches, applications and settings. These follow the Glaze discipline:
  - paper and ink, with colour that means something
  - one primary action per group
  - receipts written in the past tense
  - brand only in small, exact details: the type chips, the card corner, the time ruler and the mode switch

Both registers share one idea: a match is a card with a reason and a time on it.

## Colors

The colour strategy is Committed on loud surfaces, where ultramarine fills 30–60% of the page. Quiet surfaces are Restrained, and ink and paper do the work.

### Primary

- **Ultramarine** `#2B3BFF` is the brand field. It fills whole regions on loud surfaces and carries paper-coloured text at 6.6:1. On quiet surfaces it is used only for links, the focus ring, the selected navigation item and the selected mode.

### Secondary

- **Lime** `#D4F24A` is the go colour. It appears only on the single primary action of a loud surface, such as "Find my matches" or an email's call to action, and always carries ink text. It is never decoration.

### Type families

Each opportunity type has a colour family: a vivid chip colour, a pale tint and a deep variant.

| Opportunity type                           | Chip      | Tint      | Deep      |
| ------------------------------------------ | --------- | --------- | --------- |
| Summer internship and off-cycle internship | `#FF6B4A` | `#FFE4DC` | `#A8341A` |
| Placement                                  | `#7CC4FF` | `#DDEFFF` | `#1F5F99` |
| Spring week                                | `#B9A6FF` | `#ECE6FF` | `#5B45B0` |
| Graduate scheme                            | `#7BE0B0` | `#DDF6EA` | `#19704C` |
| Apprenticeship, co-op and other            | shell     | shell     | text-2    |

- **Chip:** the type tag, with ink text. This is the only use on quiet surfaces.
- **Tint:** on loud surfaces only, a secondary card, such as one in an email digest or a social post, may be filled with its type's tint.
- **Deep:** the label and line colour on a tinted card, at 4.5:1 or better against its tint.
- A vivid chip colour never fills a card.

### Neutral

- **Ink** `#0E1030` is a near-black with an ultramarine cast. It is used for all text, icons and lines, so even the quiet register feels like the brand. Pure black is never used.
- **Paper** `#FAFAF7` is used for card faces and page grounds, **white** for app panels, and **shell** and **line** for structure.
- Secondary text is **text-2** and tertiary text is **text-3**. Both carry the same blue cast as ink. Every text colour meets 4.5:1 on paper.

### Status

The status colours come from Glaze, each with a matching tint: ok, warn and fail. Status is always a glyph plus a word, never colour alone.

### Named Rules

- **Freshness is brightness.** A role posted in the last 24 hours shows its chip at full colour. After that the chip fades toward shell, and a closed role is shown as ink on shell.
- **One go per screen.** Lime on loud surfaces, or the ink primary button on quiet surfaces, appears once per action group.

## Typography

- **Gabarito** (OFL) is the display face: weight 800 for statements and 700 for card titles. It is chunky and rounded, so it reads as friendly without looking childish. It is only used at 20px or larger.
- **Geist** (OFL) sets all interface and body text.
- Every time, date, count and score uses tabular numerals.
- Geist Mono is used only for IDs and keys, at 0.8 of the size of the surrounding text.
- Headings use sentence case. Nothing is set in all capitals, and there are no eyebrow labels above headings.

### Hierarchy

- `display`: the opening statement of a loud surface, at most two lines. It may appear once more as the closing statement.
- `statement`: a Gabarito line inside a card, such as "Drop your CV".
- `headline`: a section head on a loud surface.
- `card-title`: a role's title on a statement card.
- `lead`: the paragraph under a loud headline.
- `title`, `heading`, `body`, `body-sm`, `label` and `caption`: the Glaze scale, used on quiet surfaces.

## Layout

- Spacing uses a 4px grid.
- Quiet surfaces cap text at 68ch and use 36px rows and 32–36px controls.
- Loud surfaces bleed to the edges. Statement cards may overlap the display line and tilt between -6° and 6°.
- **Time ruler:** matches share one horizontal time axis, from the opening date to the closing date. Each deadline is a tick on that ruler and is also written as text ("Closes 28 Nov", "in 16 days"), so the student can compare roles at a glance.
- **Mobile web is a first-class target.** Students check roles on the move.
  - Loud surfaces stack their cards vertically, with no tilt.
  - The time ruler becomes a vertical rail.
  - Leader lines become an inline "From your CV" quote.
  - Quiet surfaces drop to one column, and the matches table drops the score and status columns into the row's second line.

## Elevation & Depth

Nothing has a shadow and nothing has a gradient. Depth comes from overlap, from colour fields and from tint shifts: paper under white panels, shell under paper. Overlays lift with a 1px ring at 10% ink.

## Shapes

- 28px corners for statement cards, the brand shape.
- 12px corners for app panels and 16px for shells.
- Pills for every one-line control and chip, and 6px corners for tags.
- **Leader lines:** 1.5px ink, straight, with a dot at each end. They pin a reason to the CV line that earns it.

## Imagery

- There are no photos. Imagery is the product itself, plus the mascot.
- On loud surfaces and in empty states, the mascot appears as simple ink line drawings with at most one family colour as a fill.
- The mascot's placement rules are in `PRODUCT.md` under Brand Commitments.

## Logo

- **Mark:** "Big eye". A round body, a swept tail and a forward-looking eye with a pupil. The white of the eye is a hole, so the ground shows through it.
- **Wordmark:** lowercase "tadpole", set in Gabarito 800 at -30 tracking and outlined. ".work" stays in the domain, not the mark.
- **Colours:** ultramarine on paper, or paper on ultramarine. Ink is used only where colour can't print.
- **App icon, favicon and avatar:** the mark in paper on an ultramarine tile with 13/48 corners (`apps/web/src/app/icon.svg`, `apple-icon.png`, `favicon.ico`).
- **Source files:** `docs/brand/` holds the SVGs, a 1024 px PNG, the font licence and the trademark search sheet. In code, use `Mark`, `Wordmark` and `Lockup` from `@/components/brand/mark`.
- **Mascot use:** the pupil can move to show where tadpole is looking. Keep the body, the tail and the eye's size fixed.

## Components

### Buttons

- `button-go` (lime) is the loud primary action.
- `button-primary` (ink) is the quiet primary action.
- `button-confirm` (green) approves something tadpole has proposed and is waiting on.
- `button-secondary` is white with a 1px line.
- Interaction: a pressed button scales to 0.96 over 150ms with `ease-out`, and a disabled or pending one never scales. Colour and opacity changes take 150ms. Under reduced motion the scale is dropped and the colour change stays. Nothing springs.
- Tabs, filters, row hovers and nav links change colour only, with no press scale.
- Pending: the label and width stay, a spinner sits in the same box, and `aria-busy` and `aria-disabled` block repeat presses while focus stays put.

### Statement card

The face is paper with 28px corners. It shows:

- the type chip
- the employer
- the role, in `card-title`
- two or three "why you" reasons with leader lines
- an "Opened 2h ago · Closes 28 Nov" line in tabular numerals

On a loud surface it sits on ultramarine.

### Match row (quiet)

A Glaze item row with the type chip, the role, the employer, the score as a number, the deadline as relative time, and a status glyph plus word.

### Mode switch

A segmented pill in the app's top bar, also in settings, that shows and sets the current mode.

- **Segments:** Scan and Assist. Auto gets a segment only if it ships, and its segment then always reads "Auto, asks first".
- **Look:** a shell pill with 3px inset. The selected segment is a white pill with ink text and an ultramarine dot glyph. The other segments are text-2.
- **No colour:** modes are never colour-coded. The mode shapes what each match offers: Scan shows "Apply on site", and Assist shows "Build my pack".
- **Receipts:** every receipt names the mode it came from.

### Receipts

After tadpole acts, it says what happened in the past tense: "Built your pack for Graduate Analyst at Fenwick & Rowe, 09:12". The receipt lists the steps, names the CV lines it used, and offers a time-limited undo when one is possible.

### Apply cap (Auto only)

If Auto ships, the daily apply cap is a segmented fill with one segment per allowed application. It cannot overflow.

## Implementation

- **Tokens** live in `apps/web/src/app/globals.css` in two layers:
  - **Primitives** (`--palette-*`) sit in `:root`. Only the semantic layer reads them.
  - **Semantic roles** sit in `@theme static`. Tailwind turns them into utilities, and product code uses only these:

    | Category | Utilities |
    | --- | --- |
    | Surfaces | `bg-surface-page`, `-raised`, `-sunken`, `-brand`, `-inverse`, `-ok`, `-warn`, `-fail` |
    | Text | `text-fg`, `-subtle`, `-faint`, `-inverse`, `-on-brand`, `-on-brand-subtle`, `-link`, `-ok`, `-warn`, `-fail` |
    | Lines, hover, focus | `border-line`, `-line-on-brand`, `bg-hover`, `-hover-on-brand`, `focus`, `focus-on-brand`, `highlight` |
    | Actions | `bg-action-go`, `-go-hover`, `-primary`, `-confirm` |
    | Opportunity families | `bg-type-<kind>`, `-faded`, `-surface`, `text-type-<kind>-fg` |
    | Type roles | `text-display`, `-headline`, `-statement`, `-card-title`, `-lead`, `-title`, `-heading`, `-body`, `-body-sm`, `-label`, `-caption`, each carrying its line height, tracking and weight |
    | Radius, width | `rounded-tag`, `-panel`, `-shell`, `-card`, `max-w-page`, `max-w-measure` |
    | Motion | `.press`, `animate-loader`, `duration-(--duration-micro)` |
- **Components** live in `apps/web/src/components/ui`, are listed in `registry.json`, and are imported from `@/components/ui`:
  - `Text`, `Meta`, `Heading`
  - `Button`, `TextButton`, `buttonClasses`
  - `Icon`, `Status`, `InlineAlert`
  - `TypeChip`, `TypeSwatch`
  - `StatementCard`, `Panel`
  - `Segmented`
- **Showcase:** `/preview/components` shows every component in every state.
- **Check:** `pnpm --filter @tadpole/web check:ui` fails on:
  - raw colours, palette classes and arbitrary values
  - visual overrides on registered components
  - unregistered files in the `ui` folder

  Its allowlist (`apps/web/scripts/check-allowlist.json`) holds today's one-off layout values and only shrinks.

## Do's and Don'ts

- Do show the mechanism: a card with a reason and a time on it. The rules for example data are in `PRODUCT.md` under Evidence on Hand.
- Do say what happens and when: "We check employers' job boards several times a day."
- Don't use gradients, glows, shadows, emoji in the interface, rows of equal stat cards, logo strips, icon tiles, eyebrow labels or coloured edge bars.
- Don't fill a card with a vivid chip colour, and don't use lime for anything but the one go action.
- Don't use pure black, or greys without the ink's blue cast.
- Don't use "seamless", "effortless", "dream job" or "unlock".
