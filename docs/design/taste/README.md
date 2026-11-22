# Taste references

Design-DNA reads of two reference sites, produced with [taste-skill](https://github.com/senlindesign/taste-skill) by senlindesign: its `extract.js` was run in headless Chromium over CDP (1440×900, single page), then the skill's four steps (measure, pattern, taste, observer) turned that data and the screenshots into `{domain}.md` (Design Map + Taste DNA) and `{domain}.json`.

**Caveat:** the live crmai.framer.website ("Orbit") is a white AI-CRM template with stock photos and a #2075FF accent. It has no halftone ultramarine hero or classical figure. Check the URL with the founder before treating it as the landing reference.

## What tadpole takes from each

**Orbit (crmai.framer.website), for the landing page**

- Keep every primary CTA ink or paper and spend ultramarine #2B3BFF on whole surfaces (hero field, one closing band, stat tiles), never on button fills. Orbit does this with #000 buttons and #2075FF tiles.
- Use one weight per family and let size carry rank. Tighten tracking as size grows (Orbit: -2px at 68px, -1.5px at 48px, 0 at 24px). Conflict: Orbit sets headlines in Geist 500. Keep Instrument Serif 400 for display and apply only the tracking ramp.
- Show product fragments as a white card on a shell #F1F1EE tray with at most one soft shadow (Orbit: `0 13px 44px rgba(0,0,0,0.06)`). Conflict: Orbit uses 16–24px radii, so cap these at tadpole's 8px card radius.
- Put a proof line above the H1, as a real number set in Geist Mono (e.g. roles opened today). Don't copy Orbit's stars and invented customer count.
- Build the stats section as a bento grid that mixes dithered-painting tiles with flat ultramarine, lime and ink tiles. Conflict: Orbit's palette (#2075FF, #FF9820 orange, black) and stock photos of people don't fit tadpole. Swap in tadpole's palette and public-domain paintings.
- Don't take Orbit's 58px pill buttons, Inter/Switzer body text, or its missing `:focus-visible` and reduced-motion handling.

**BoardUI (boardui.com), for the app dashboard**

- Separate widgets with surface steps (paper #FAFAF7 page, shell #F1F1EE wells, white rows, line #E3E3EA tracks) instead of shadows, as BoardUI does with #F7F7F7 wells and ≤5%-opacity shadows.
- Give one colour the job of "actionable or selected". Give chart series the chip-coral/sky/lilac/mint set, never that colour. Conflict: BoardUI's action colour is blue #1F6FFF. Tadpole's quiet app UI uses ink buttons, so decide whether ultramarine is limited to selected state or kept off the app entirely.
- Keep BoardUI's concentric radius order (frame > widget > control > chip) but remap the values to tadpole's 8 / 6 / 4 / 2px. BoardUI's 10px controls and 16–28px cards exceed tadpole's range.
- Use the 14px/13px density for tables and sidebars (tadpole body-sm and label). Pair one large figure with a small unit per widget. Conflict: BoardUI sets figures in proportional Inter. Tadpole sets data in Geist Mono or tabular numerals.
- Copy the interaction baseline as-is: 150–220ms transitions on colour, opacity and transform only, `:focus-visible` rings, and `prefers-reduced-motion` handling.
- Don't take BoardUI's pure-grey text ladder (#0A0A0A / #737373 / #A1A1A1; tadpole's greys are tinted toward ink, #575A73 / #6E7089), its theme-swatch picker, or its mascot and agent widgets.
