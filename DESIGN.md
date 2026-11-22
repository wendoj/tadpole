---
name: tadpole
description: Roles that fit your CV, the day they open.
colors:
  ultramarine: "#2B3BFF"
  ultramarine-deep: "#1C27C9"
  ultramarine-line: "#5865FF"
  periwinkle: "#DADEFF"
  lime: "#D4F24A"
  navy: "#14152B"
  slate-600: "#575A73"
  slate-500: "#62657D"
  slate-400: "#83869D"
  slate-300: "#C9CBD8"
  slate-200: "#E2E3EA"
  slate-100: "#F0F1F5"
  paper: "#FAFAF7"
  white: "#FFFFFF"
  ok: "#1A7640"
  live: "#3DDC84"
  ok-tint: "#E6F4EA"
  warn: "#8A5A00"
  warn-tint: "#FBF0D9"
  fail: "#B23C29"
  fail-tint: "#FBE9E5"
typography:
  display:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6vw, 4.5rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 4vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  card-title:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  heading:
    fontFamily: "Gabarito, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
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
  tag: "4px"
  panel: "8px"
  shell: "12px"
  card: "20px"
  frame: "24px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "20": "80px"
  "28": "112px"
components:
  button-primary:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    height: "36px"
    padding: "0 16px"
  button-primary-lg:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.tag}"
    height: "48px"
    padding: "0 24px"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.tag}"
  button-light-hover:
    backgroundColor: "{colors.periwinkle}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.tag}"
  button-ghost:
    textColor: "{colors.navy}"
    rounded: "{rounded.tag}"
  type-tag:
    backgroundColor: "{colors.slate-100}"
    textColor: "{colors.slate-600}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    height: "24px"
    padding: "0 8px"
  product-frame:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.shell}"
  brand-panel:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.white}"
    rounded: "{rounded.frame}"
  card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.shell}"
    padding: "32px"
---

# Design System: tadpole

tadpole's look comes from its own logo kit (`docs/brand/brand.json`): ultramarine, paper, a blue-grey neutral, a pale periwinkle, lime and the Gabarito face the wordmark is drawn in. Four sites shaped how the kit is used:

- **paper.design:** two-tone headings, hairline borders, product screenshots in window chrome, and the canvas frame of vertical rails with square handles.
- **Seline:** real product UI as the main visual, and live numbers written into a sentence.
- **ElevenLabs:** a bordered grid of names, and calm sections that each make one point.
- **Cloudflare:** the hero as one full-width colour block with a faint dot grid.

Product truth lives in `PRODUCT.md`: the voice, where the mascot can appear, and the rule against invented users, testimonials, logos and metrics. This file covers how things look.

There are two registers:

- **Persuade:** the landing page, emails and social posts. Ultramarine fills whole panels, headings run at display size, and example product UI sits inside window chrome.
- **Operate:** onboarding, matches and settings. Paper and white, with ultramarine only on the primary action, links, focus and selected states.

## Colors

- **Ultramarine** `#2B3BFF` is the brand colour. It fills the primary button, the selected filter, the hero's upload panel and the closing band. White text on it measures 6.6:1.
- **Ultramarine-deep** `#1C27C9` is the hover state of ultramarine and of links.
- **Navy** `#14152B` is the text colour. Pure black is never used.
- **Neutrals** are blue-grey, never warm. Slate-600 `#575A73` is secondary text (6.5:1 on paper). Slate-500 `#62657D` is faint text (at least 4.5:1 on paper, white and slate-100). Slate-400 `#83869D` is the grey half of a two-tone heading and is used only at 24px or larger (3:1). Slate-200 is the hairline, and slate-300 is the stronger line for window dots and handles.
- **Paper** `#FAFAF7` is the page ground. White is for cards and product frames. Slate-100 is the sunken ground for table headers and tags.
- **Periwinkle** `#DADEFF` is the light button's hover and the heading grey on ultramarine. Use it sparingly, on small areas only.
- **Lime** `#D4F24A` marks the CV line a reason points at, the headline highlight and text selection. It is never a button or a fill for a whole area.
- **Live** `#3DDC84` is the live dot only. It is too light for text, so green words stay `ok`.
- **Status:** ok, warn and fail, each with a tint, always shown as an icon or dot plus a word.
- **Opportunity types have no colour.** A type is written as text. The family palette in `globals.css` only drives the time ruler's bars in the app.

## Typography

- **Gabarito** sets display, headline, title, card-title and heading. Weights are 500 for large sizes and 600 for card titles and headings. It is never used below 20px.
- **Geist** sets all body and interface text.
- **Geist Mono** sets dates, times, counts in tables and window-chrome URLs, where it reads as data. Never buttons or headings.
- **Two-tone heading:** the `Heading` component's `continuation` prop puts a second sentence on its own line in slate-400. Each half is a full sentence.
- Every time, date, count and score uses tabular numerals.
- Headings are sentence case. No eyebrow labels, no all-caps.

## Layout

- Spacing uses a 4px grid. Landing bands use 80px of vertical padding, 112px from md up.
- **Canvas frame (landing):** the content column has 1px side rails from md up. Each band starts with a hairline top border, and `.rail-cut` draws a 7px square handle where that border meets each rail.
- Hero: one ultramarine block with 24px corners, 8px from the viewport edges, under the nav. The heading spans the block on two lines. Under it, a 12-column grid puts the intro and updated line in 4 columns and the upload window in 8. On phones the window drops below the intro and a "Drop your CV" button links to it. The page rails start below the hero.
- Operate screens cap text at 56ch and use 36px controls.
- **Time ruler:** deadlines share one horizontal axis, and each is also written as text ("Closes 28 Nov, in 16 days").
- Mobile web is a first-class target. Grids stack to one column at 390px.

## Imagery

- The main imagery is the product itself: the upload form, a matches frame and small UI fragments in cards.
- Example UI is marked "Example" once, in its window chrome. Employers in examples stay unnamed ("A trading firm").
- No paintings or photographs. Where a card needs a picture, it gets a `BrandBand`: an ultramarine strip with the dot grid and one crayon sticker that names what the card is about.
- The mascot rules in `PRODUCT.md` still apply.

## Elevation and depth

- Depth comes from colour panels and hairlines, not shadows.
- `shadow-product` (three soft layers) is used only on product frames: the upload window and the matches frame.
- No gradients. The one exception is the highlight sweep's flat fill.
- `DotGrid` sits inside ultramarine panels as decoration, in `line-on-brand`, fading toward the bottom.

## Shapes

- Corners: 4px buttons and tags, 8px panels and inner lists, 12px cards and product frames, 24px brand panels.
- An inner surface inside a padded parent keeps the parent's radius minus the padding, or its own token when the padding is over 24px.

## Logo

- **Mark:** "Big eye". A round body, a swept tail and a forward-looking eye. The white of the eye is a hole.
- **Wordmark:** lowercase "tadpole", outlined from Gabarito 800 as an SVG path.
- **Lockup:** the mark in ultramarine and the wordmark in the text colour. `mono` puts both in the text colour on dark grounds.
- **Source files:** `docs/brand/`. In code, use `Mark`, `Wordmark` and `Lockup` from `@/components/brand/mark`.

## Components

- **Buttons:** `primary` is ultramarine and the only filled button on a light ground. `light` is white with navy text and is the primary action on ultramarine. `secondary` is white with a hairline, `ghost` has no fill, and `danger` is white with red text. Green is a status colour, never a button.
- **Press:** a pressed button scales to 0.96 over 150ms with `ease-out`. A disabled or pending button never scales. Reduced motion drops the scale.
- **Type tag (`TypeChip`):** slate-100 ground, slate-600 caption text, 4px corners. No dot and no colour. Tables write the type as plain text instead of a tag.
- **Product frame:** white, 12px corners, `shadow-product`, window chrome with three slate-300 dots and a mono URL.
- **Brand panel:** ultramarine, 24px corners, `DotGrid` behind its content, class `on-brand` so focus rings switch to lime.
- **Card:** white, 12px corners, a hairline ring, title and one sentence at the top, a UI fragment pinned to the bottom.
- **Live sentence:** a headline-size sentence of counts from `getOpenBoard()`. Each number is a `CountingNumber` with the `.live-figure` dotted ultramarine underline.
- **Employer grid:** a bordered cell grid of the employers with the most open roles, each with its open count and its applicant tracking system in mono. It is labelled "Most open roles right now", never as partners or customers. Names only, no logos.
- **Open board:** a filterable table of the newest roles. Columns: role and employer, type, closes, opened.
- **FAQ:** native `details` rows with a plus that turns into a cross.
- **Inline pills (hero heading):** words in the heading set as pills that scale with the type (`.inline-pill`). "CV" is lime with a crayon notebook. "open" is white with the pulsing live dot. They are the words themselves, not extra labels.
- **Stickers:** `Sticker` (`components/brand/sticker.tsx`) redraws a `trazo-stickers` (MIT) crayon sticker in brand colours, keeping each crayon layer's lightness step so the texture survives. `tone="lime"` swaps the blue steps for lime on ultramarine. Each sticker shows what its card is about: a notebook for the CV, two hearts for keeping matches, a sparkle for the first match, bubbles around the mascot. They pop in once and tilt 4 degrees on hover. Never the "characters" set, which draws other companies' characters.
- **Updated line:** "76 roles, updated 12 min ago" from the last finished crawl, under the hero intro. Past 24 hours it reads "Checked several times a day" and the heading's live dot stops pulsing.
- **Native controls:** radios, checkboxes and range inputs take the selected colour through `accent-color`.
- **App shell, match board, form controls:** see `apps/web/src/components/app` and `/preview/components`.

## Motion

- Subtle level, from Animate UI (`@animate-ui/react` on `motion`).
- The hero's heading is on screen at first paint. The lead and the upload panel enter once on load, 100ms apart, rising 16px out of a 2px or 4px blur.
- Stickers pop in once on load.
- The live sentence's numbers count up once when they scroll into view.
- Nothing else fades in on scroll.
- Under reduced motion everything is shown at rest, and counts show their final values.

## Implementation

- **Tokens:** primitives (`--palette-*`) sit in `:root`. Semantic roles sit in `@theme static` in `apps/web/src/app/globals.css`. Product code uses only the semantic utilities.
- **Components** live in `apps/web/src/components/ui`, are listed in `registry.json` and are imported from `@/components/ui`.
- **Showcase:** `/preview/components`.
- **Check:** `node apps/web/scripts/check-system.mjs --root apps/web` fails on raw colours, arbitrary values, px values in CSS and visual overrides on registered components.

## Conversion rules

- One action: "Drop your CV". The hero holds the upload itself. The closing band and the phone hero button link to it with the same words.
- Proof is live data. The live sentence, the employer grid, the deadline card and the open board all read `getOpenBoard()`. If the data is unavailable they are hidden.
- Ask for nothing before value. The CV drop works first, and the account ask comes after matches are shown.
- Reassurance sits next to what it reassures: the privacy facts are a card beside the eligibility and deadline cards, and in the FAQ.

## Do's and don'ts

- Do show the mechanism: a match with its reason, the CV line behind it and its deadline.
- Do write numbers into sentences when they are the point.
- Don't invent social proof: no "Used by N students", customer logos, testimonials or star ratings.
- Don't add pills or tags that repeat what a row already says.
- Don't colour-code opportunity types.
- Don't use lime for buttons, warm greys, pure black, or gradients.
- Don't fade cards or sections in on scroll.
- Don't use "seamless", "effortless", "dream job" or "unlock".
