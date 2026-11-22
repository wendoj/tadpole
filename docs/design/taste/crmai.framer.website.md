> Captured 1440×900, single page. The live page is the "Orbit" AI-CRM template: a white page with stock photography and a #2075FF accent. It does not show a halftone ultramarine hero or a classical figure.

# Design Map

## Spacing Scale

- Component: 4, 8, 10, 12, 16, 20, 24px (10px and 24px most frequent, 30 uses each)
- Layout: 40, 48px
- Section: 80, 96, 100px (footer padding 100px 40px 40px)
- Method: flex `gap` (section gap 45px, footer gap 96px); not a strict 8px grid (10, 5, 14px present)

## Font Hierarchy

- Hero H1: Geist 68px / 74.8px, 500, -2px
- H2: Geist 48px / 57.6px, 500, -1.5px
- H3: Geist 32px / 48px, 500, -1px
- H4: Geist 24px / 28.8px, 500
- H5: Geist 20px / 32px, 500
- Body / lead: Inter 16px / 28.8px, 500
- Card body: Inter 14px, 400
- Caption: Inter 12px, 400
- Weights in use: 500 and 400 only

## Color Palette

- #FFFFFF: page background (81.3% of area)
- #F7F7F7: trays behind cards, pricing band (16.7%)
- #000000: text, all primary buttons, featured pricing card, footer logo
- #3B3B3B: secondary text
- #2075FF: accent tiles only (one stat card, closing CTA band, 24px icon chips, pricing bullets)
- #FF9820: second accent tile (stat card, icon chip)
- #FFC107: rating stars (decorative, <1%)
- ~#F0F0F0: hero background grid lines (decorative)
- Neutrals: pure grey, no hue tint

## Image Ratios

- Hero photo left: 790×503, 1.57:1
- Hero photo right: 446×502, 0.89:1
- Stat-grid photo tiles: ~2.25:1 and ~1.1:1
- Logo strip: 3.15:1

## Component Tokens

- Radius: 16px cards and photos (52 uses), 12px inner chips, 20/24px large trays, 58px pill buttons, 0 16px 16px 0 on the active feature tab (with a 2px #2075FF left rule)
- Nested radius: tray 16–20px → card 16px → chip 12px
- Shadows: `0 13px 44px rgba(0,0,0,0.06)` on floating mock-up cards only; `inset 0 0 0 1px #000` button outline
- Buttons: pill 58px radius, padding 12px 22px; primary #000 fill / #FFF text; secondary #FFF with 1px light border
- Grid: 1260px content (90px side margins at 1440), 3 × 404px columns, 24px gutter
- Alignment: hero and section intros centred; feature copy, pricing heading and FAQ left-aligned
- Motion: `color 0.6s cubic-bezier(0.65,0.02,0.56,1)`, some `all` transitions; no `:focus-visible`, no `prefers-reduced-motion` handling

---

# Taste DNA

### Black buttons, coloured tiles

- **Trigger**: When deciding where the brand blue goes on a white page with a dozen CTAs
- **Decision**: Chose #000000 pills for every primary button (Contact, Get Orbit For Free, Book A Demo, Buy Now) over brand-blue buttons, and spent #2075FF only on whole tiles: one stat card, the closing CTA band, 24px icon chips and pricing bullets
- **Reason**: A colour that appears on every button stops meaning anything. Withheld from controls, blue can mark the two or three blocks that carry a result, and black still reads as "press here" on white without competing with them
- **Evidence**: #000000 is 2% of background area but fills all four primary button types; #2075FF is visible only on the 90% stat tile, the CTA band and icon chips; the secondary button is white with a 1px border; #FFFFFF + #F7F7F7 cover 98% of the surface

### One weight, tracking tightens with size

- **Trigger**: When building heading hierarchy from 68px down to 20px
- **Decision**: Chose one Geist weight (500) for every heading and let size plus letter-spacing carry rank (-2px at 68px, -1.5px at 48px, -1px at 32px, 0 at 24px and below) over a 700 display weight or a weight ladder
- **Reason**: A 68px headline at 500 is already loud. More weight would make it shout over the product mock-ups placed directly under it, and progressively tighter tracking stops large type from looking gappy
- **Evidence**: weights 500 ×124 and 400 ×50, no 600/700; H1 68px -2px (-2.9%); H2 48px -1.5px (-3.1%); H3 32px -1px; H4 24px normal; size steps 68→48→32→24 ≈ 1.42×, 1.5×, 1.33×

### Grey tray, white card

- **Trigger**: When product UI fragments (charts, donut, order card) need to sit on the marketing page without looking like flat screenshots
- **Decision**: Chose a two-step surface (white 16px-radius card inside a #F7F7F7 tray) plus a single 6%-opacity 44px-blur shadow over bordered cards or stacked multi-layer shadows
- **Reason**: The tray tells the reader "this is a sample of the product", and one soft shadow lifts the white card enough to feel like a live object without turning the page into a pile of floating panels
- **Evidence**: #F7F7F7 = 16.7% of background area across 8 trays; `0 13px 44px rgba(0,0,0,0.06)` used 3 times, only on floating mock-up cards; 16px radius ×52, inner chips 12px; no 1px card borders visible in the screenshot

### Proof above the headline

- **Trigger**: When choosing what sits above and directly below the H1
- **Decision**: Chose a social-proof line above the H1 (3 overlapping ~44px avatars, 5 stars, "38,456 Happy Customers.") and two photos of people (790px at 1.57:1, 446px at 0.89:1) at the fold over a product-screenshot hero
- **Reason**: A visitor who has never heard of the product decides whether to keep reading from who else uses it, before reading the claim. The dashboard mock-ups wait until the second section
- **Evidence**: avatar stack and rating at y≈170–210, above the H1 at y≈245; hero photo row starts at y=642 inside the first 900px viewport; the first product mock-up ("AI Scoring" donut) appears only after the "Trusted by 15,000+" logo strip
