> Captured 1440×900, single page. A cookie banner (bottom right) and a floating accent-swatch bar overlay the screenshots; both are excluded from the analysis. The full-page capture rendered blank below ~3,200px, so the lower page was checked with scrolled viewport shots.

# Design Map

## Spacing Scale

- Base unit: 2px (Tailwind v4 0.5 steps)
- Component: 2, 4, 6, 8, 10, 12, 16, 20px (10px dominant: 1,271 uses; 8px: 359)
- Layout: 24px gallery gutter (~approx), 20px showcase gap, 64px footer top margin
- Section: 108px (hero section → showcase)
- Method: flex/grid `gap` (24 grid containers)

## Font Hierarchy

- Hero H1: Inter 72px / 84px, 500, -1.44px (-2%)
- Section heading: Inter 48px, 500
- Widget metric: Inter 24px, 500 ("31,600", "958", "32,459")
- Lead: Inter 16px, 400, max-width 612px
- UI default: Inter 14px, 500 (751 uses)
- UI secondary / unit labels: Inter 13px, 400 (286 uses)
- Caption / badge: Inter 12px, 500–600
- Code / timers: JetBrains Mono 14px (npm command, "0.9s")
- Weights: 500 ×875, 400 ×410, 600 ×18

## Color Palette

- #FFFFFF: page and inner rows (68.6%)
- #F7F7F7: widget wells (29.8%)
- #EBEBEB: chart tracks, dividers, gallery card edge
- #D4D4D4: strong border / disabled
- #0A0A0A / #737373 / #A1A1A1: text primary / secondary / tertiary
- #1F6FFF: action and selected state only
- #00D5BE: data series (Steps bars)
- #DDD6FF / #A684FF / #8E51FF: violet heatmap ramp
- #7CCF00 on lime tint, #3D6300 text: positive delta badge ("+14.8%")
- Neutrals: pure grey (CIELAB a = b = 0), no hue tint

## Image Ratios

- Avatars and provider icons: 1:1 at 24–52px
- Widget card: 360×330, 1.09:1
- Component gallery card: 380×234, 1.62:1

## Component Tokens

- Radius ladder: 28px showcase frame → 20px widget → 16/18px gallery card → 10px control (×550) → 6/4px → 3px chip/checkbox (×273); 9999px avatars, toggles, segmented control (×166)
- Shadows: Tailwind ring stacks ending in ~`0 1px 2px rgba(0,0,0,0.05)` (imperceptible); `0 -2px 13px rgba(0,0,0,0.043)` on floating bars
- Buttons: 10px radius, 8–10px padding, 14px/500; primary #1F6FFF fill, secondary white with 1px border and leading icon
- Table: ~41px rows, checkbox + avatar + name, dropdown status pill, tinted status chip, right-aligned price
- Grid: ~1260px content; hero text block 980px; showcase 2 × 628px, 20px gap; gallery 4 columns
- Motion: `background-color 0.15s`, `opacity 0.18s ease-out`, `color/background/border 0.15s cubic-bezier(0.4,0,0.2,1)`, `box-shadow, transform 0.22s`
- Interaction: `:focus-visible` present, `prefers-reduced-motion` handled, ⌘K quick search, light/dark toggle

---

# Taste DNA

### Wells instead of shadows

- **Trigger**: When a single screen holds 10+ widgets (charts, table, sidebar, calendar) that must read as separate objects
- **Decision**: Chose #F7F7F7 recessed wells and #EBEBEB tracks to separate widgets over drop-shadow elevation; the shadows that exist are 4–5% opacity and invisible in the screenshot
- **Reason**: On a dense screen every shadow adds an edge, and ten shadowed cards produce a grid of grey halos that compete with chart lines. A 3% grey step separates objects without adding a line
- **Evidence**: #F7F7F7 = 29.8% of background area; of 109 sampled shadow values, 84 have a single visible layer at rgba(0,0,0,0.05) or less and 8 are fully transparent; white table rows and stat tiles sit inside #F7F7F7 wells (9B / 562.7M / 12h 54m / 62 days); gallery cards use a 1px #EBEBEB edge, not a shadow

### One blue for doing, other hues for data

- **Trigger**: When the same screen needs both a clickable accent and colourful charts
- **Decision**: Chose #1F6FFF only for actions and selected state (Get Pro, Install for free, active sidebar item "Home 152", checked checkboxes, Accept) and gave charts teal #00D5BE, a violet ramp and pink, over one brand hue used for both
- **Reason**: Users learn within seconds that blue means "you can press this". If the bars were blue too, a chart would look tappable and a button would look like data
- **Evidence**: #1F6FFF on banner, primary buttons, active nav, checkbox fill; Steps bars #00D5BE; heatmap #DDD6FF/#A684FF/#8E51FF; status uses tinted chips (red "Delivery failed", green "Shipped"); text uses 3 pure greys #0A0A0A/#737373/#A1A1A1

### Concentric radii

- **Trigger**: When nesting controls inside widgets inside a showcase frame
- **Decision**: Chose a stepped radius per nesting level (28px frame → 20px widget → 10px control → 3px chip/checkbox, pills for avatars and toggles) over one radius everywhere
- **Reason**: When an inner corner has the same radius as its parent, the gap between them looks thicker at the corners than along the edges. Stepping the radius down keeps the gutter even
- **Evidence**: 10px ×550 (inputs, selects, buttons); 3px ×273 (checkboxes, small chips); 9999px ×166 (avatars, toggles); cards 16/18/20px; outer frame 28px ×26

### 14px is the interface

- **Trigger**: When setting the base size for tables, sidebars and widget labels
- **Decision**: Chose 14px/500 as the default UI text with 13px for secondary labels, and reserved large sizes for one metric per widget (24px "31,600" beside a 13px "total steps"), over a 16px reading-first base
- **Reason**: Dashboards are scanned, not read. 14px fits five table columns with avatars and dropdowns in ~41px rows, and a large number beside a small unit lets the eye land on the value first
- **Evidence**: 14px ×751 and 13px ×286 of ~1,300 sized nodes, 16px ×118; weight 500 ×875 vs 400 ×410; one 72px H1 and one 48px H2 on the whole page; JetBrains Mono only for code and timers
