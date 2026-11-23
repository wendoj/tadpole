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
- **Cloudflare:** a faint dot grid inside colour panels.
- **Firecrawl:** a sticky, frosted nav that runs inside the page rails.
- **shadcn signup-02:** `/login` as a form beside a product panel.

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
- **Caveat** (600) sets the hero's one hand-written note, in ultramarine. Nowhere else.
- **Geist Mono** sets dates, times, counts in tables and window-chrome URLs, where it reads as data. Never buttons or headings.
- **Two-tone heading:** the `Heading` component's `continuation` prop puts a second sentence on its own line in slate-400. Each half is a full sentence.
- Every time, date, count and score uses tabular numerals.
- Headings are sentence case. No eyebrow labels, no all-caps.

## Layout

- Spacing uses a 4px grid. Landing bands use 80px of vertical padding, 112px from md up.
- **Canvas frame (landing):** the content column has 1px side rails from md up. Each band starts with a hairline top border, and `.rail-cut` draws a 7px square handle where that border meets each rail.
- **Nav (landing):** sticky and frosted (`bg-surface-page/80` with a blur), inside the rails. Its bottom hairline appears once the page scrolls. "Drop your CV" is always in the DOM and revealed by CSS (`.nav-cta`), keyed to the static `#hero-end` marker after the hero, so nothing remounts while scrolling. "Drop your CV" joins "Sign in" once the hero's upload has gone under the nav, and leaves only once the upload is well back in view, so small scrolls near the line don't flicker it.
- **Hero:** inside the rails like every other band, on the paper ground. The heading spans the column on two lines. Under it, a 12-column grid puts the intro, the updated line and a tilted example match in 5 columns, and the upload window, on an ultramarine panel, in 7. The example match sits at the foot of its column, level with the bottom of the panel. A hand-written "start here" sits above the panel, and its drawn arrow ends just after the upload's own "Drop your CV here" heading. On phones the example match hides and the note and window follow the intro.
- Operate screens cap text at 56ch and use 36px controls.
- **Deadlines:** in the app they are a Closes column, sortable with Closing soonest. The shared time ruler was removed from the board because it repeated that column.
- Mobile web is a first-class target. Grids stack to one column at 390px.

## Imagery

- The main imagery is the product itself: the upload form, a matches frame and small UI fragments in cards.
- Example UI is marked "Example" once, in its window chrome. Employers in examples stay unnamed ("A trading firm").
- No paintings or photographs. Where a card needs a picture, it gets a `BrandBand`: an ultramarine strip with the dot grid and one line icon that names what the card is about.
- The mascot rules in `PRODUCT.md` still apply.

## Elevation and depth

- Depth comes from colour panels and hairlines, not shadows.
- `shadow-product` (three soft layers) is used only on product frames: the upload window and the matches frame.
- No gradients. The one exception is the highlight sweep's flat fill.
- **Dither field:** the hero's upload panel and the closing band carry `DitherField`, a slow 4x4 ordered-dither warp in ultramarine and `--color-dither` (Paper Shaders' `Dithering`, Apache-2.0). It is the page's one effect. It holds still under reduced motion and falls back to `DotGrid` without WebGL.
- `DotGrid` sits behind the brand bands in the app, in `line-on-brand`, fading toward the bottom.

## Shapes

- Corners: fully round buttons, chips and segmented controls. 4px tags, 8px inputs and inner lists, 12px icon tiles, 20px cards, panels and product frames, 24px brand panels.
- An inner surface inside a padded parent keeps the parent's radius minus the padding, or its own token when the padding is over 24px.

## Logo

- **Mark:** "Big eye". A round body, a swept tail and a forward-looking eye. The white of the eye is a hole.
- **Wordmark:** lowercase "tadpole", outlined from Gabarito 800 as an SVG path.
- **Lockup:** the mark in ultramarine and the wordmark in the text colour. `mono` puts both in the text colour on dark grounds.
- **Source files:** `docs/brand/`. In code, use `Mark`, `Wordmark` and `Lockup` from `@/components/brand/mark`.

## Components

- **Buttons:** fully round. `primary` is ultramarine and the only filled button on a light ground. `light` is white with navy text and is the primary action on ultramarine. `secondary` is white with a hairline, `ghost` has no fill, and `danger` is white with red text. Green is a status colour, never a button.
- **Press:** a pressed button scales to 0.96 over 150ms with `ease-out`. A disabled or pending button never scales. Reduced motion drops the scale.
- **Type tag (`TypeChip`):** slate-100 ground, slate-600 caption text, 4px corners. No dot and no colour. Tables write the type as plain text instead of a tag.
- **Product frame:** white, with window chrome on the matches frame only (the hero upload has none), 20px corners, `shadow-product`, window chrome with three slate-300 dots and a mono URL.
- **Brand panel:** ultramarine, 24px corners, `DotGrid` behind its content, class `on-brand` so focus rings switch to lime.
- **Card:** the first detail card sits 1 degree askew from md up, after Seline's bento. White, 20px corners, a hairline ring, an icon tile, the title and one sentence at the top, a UI fragment pinned to the bottom.
- **Sign in (`/login`):** two columns. The left holds the lockup, "Sign in to tadpole", a white "Continue with Google" button with Google's logo (when configured), an "or" rule, the email field and "Email me a link" stacked full width, and a line saying that signing in accepts the Terms and Privacy Policy. The field is a pill (`Input shape="pill"`) so it matches the buttons around it. The right is an ultramarine panel with an example match. Phones show the left column only.
- **Live sentence:** a headline-size sentence of counts from `getOpenBoard()`. Each number is a `CountingNumber` with the `.live-figure` dotted ultramarine underline.
- **Employer grid:** a bordered cell grid of the employers with the most open roles, each with its open count and its applicant tracking system in mono. It is labelled "Most open roles right now", never as partners or customers. Names only, no logos.
- **Open board:** a filterable table of the newest roles. Columns: role and employer, type, closes, opened.
- **FAQ:** native `details` rows with a plus that turns into a cross.
- **Inline pill (hero heading):** "CV" is set as a lime pill with the `doc` icon (`.inline-pill`), sized in em so it scales with the heading. It is the word itself, not an extra label.
- **Icons:** Lucide (`lucide-react`), wrapped by `Icon` in `components/ui/icon.tsx`: 16px, `currentColor`, the stroke set in rendered pixels (`absoluteStrokeWidth`) to match the text weight. Product code names what an icon stands for (`cap` for eligibility, `clock` for deadlines, `lock` for privacy, `external` for applying on the employer's site, `doc` for the CV, `bookmark` for saving, `sparkle` for the first match) and never imports Lucide directly. No other icon sets, emoji or sticker packs.
- **Brand band:** `BrandBand` heads a card with an ultramarine strip, the dot grid and one icon in a lime tile. It replaces pictures on `/start`, the first match, the sidebar's "Keep your matches" card, and the mascot's pond tile.
- **Hand note:** never repeats the label it points at. The hero's says "start here". Under the matches frame, "the line that earned it" points up at the last match's CV highlight, after Seline's "our killer feature". `HandNote` pairs a Caveat note with an authored SVG arrow that points at what it names. The words fade in, then the arrow draws from its tail and its head follows. Hidden from screen readers, since the upload labels itself.
- **Peek match:** a short white example match (role, fit, the CV line, "Example") tilted 2 degrees at the foot of the intro column, with `shadow-float`, so the first screen shows the result beside the ask. Its role is not repeated in the matches frame below.
- **Upload (`StartForm`):** a dashed drop box with a 64px pale-blue icon tile. While a file is dragged over it, the box turns lime and says "Drop it". Nothing sits between the box and the upload: the 18+ rule lives in the terms.
- **Updated line:** a still live-green dot and "76 roles, updated 12 min ago" from the last finished crawl, under the hero intro. Past 24 hours it reads "Checked several times a day" with no dot. Nothing pulses.
- **Select:** `Select` is the native select in the buttons' pill shape with a Lucide chevron, and an optional leading glyph so a status reads as glyph plus word (Applied takes `check` in `ok`).
- **Native controls:** radios, checkboxes and range inputs take the selected colour through `accent-color`.
- **App shell:** after shadcn-fintech's inset sidebar, kept minimal. The sidebar sits on the sunken ground: the lockup, a flat nav (Matches with its count, What I'm looking for, Settings), and the account at the foot, with "Keep your matches" above it for guests. The page sits in a paper panel with 20px corners and a hairline ring. Phones get a top bar with icon links and the avatar.
- **Account menu:** the avatar from sign-in (Google's picture, else an initial on periwinkle) opens a `Menu` with Settings and Log out, or Sign in for guests. Headers show it instead of "Sign in" whenever an account is signed in.
- **Match board:** after AIApply's job list and Trackr's tracker. One toolbar: view switches with counts (To review, Saved, Applied, Not for me), a search field, a type select and a sort select (Best fit, Closing soonest, Newest). Then one panel with a header row (Employer, Role, Opened, Closes, Status) and a row per role. Alerts are switched on in settings, not on the board.
- **Match rows:** one line of facts per role. The employer's logo (from `/api/logo/[companyId]`, fetched by our server so the student's browser never contacts a third party; their initial when there is none) and name. The title, then one subtle line: type and places, then a `Fit 95` tag (`BadgeToggle`). The tag opens the reason and any gaps in a sunken box under the row, so the reason is read whole instead of clipped. Then the opened date, the closing date ("Rolling", or nothing when the employer gives none), the status select (Not applied, Applied, Not for me), an icon-only bookmark and Apply. Below xl the row stacks and the dates gain the words "Opened" and "Closes". Labels never repeat what a column header or tag already says.
- **Match board, form controls:** see `apps/web/src/components/app` and `/preview/components`.

## Motion

- Subtle level, from Animate UI (`@animate-ui/react` on `motion`).
- The hero's heading is on screen at first paint. The lead and the upload panel enter once on load, 100ms apart, rising 16px out of a 2px or 4px blur.
- The live sentence's numbers count up once when they scroll into view.
- Nothing else fades in on scroll.
- **Nav button:** the grid track opens from 0fr to 1fr over 260ms so Sign in slides over, then the button fades and grows in from 0.9, 100ms later. It closes the same way in reverse. CSS transitions retarget mid-flight. Reduced motion keeps only the fade.
- **Feature cards:** on hover the shadow rises to `shadow-float` and the ring darkens over 300ms, and the icon tile turns ultramarine with a white icon over 150ms. They don't lift, because they aren't links.
- **FAQ:** rows open and close on animate-ui's `transition.disclosure` (350ms, soft ease-out): height from 0 to auto through `interpolate-size`, with a fade and a 2px blur. The plus turns into a cross on the same press.
- Under reduced motion everything is shown at rest, and counts show their final values. The nav button and FAQ answers only fade, and nothing moves.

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
