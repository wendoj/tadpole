---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---
## Scope
The marketing landing page (`/`, `(marketing)/page.tsx`). Visitor mode: Persuade. This is the loud surface of the Painted pond world; app screens (onboarding, matches, applications, settings) are Operate and keep the quiet rules inside the same world.

## Audience and action
UK students in any year, deciding in seconds whether tadpole is worth their CV. The one action: upload a PDF CV to get matches. Proof is shown, not claimed: example match cards with reasons and deadlines, labelled as examples. No invented users, employers, testimonials or speed figures (PRODUCT.md, Evidence on Hand).

## Direction contract
THESIS: Old paintings, dithered into ultramarine, hold real product UI. The founder picked two references, Orbit (halftone ultramarine, classical figure) and Qredible (blue sky, serif headline, product UI floating over a landscape), and the page combines them.

OWN-WORLD: Ultramarine #2B3BFF owns the hero and the close. Constable's "Wivenhoe Park" (a pond, which suits a tadpole) is dithered into five brand blues for the hero and shown in colour for the close. Raphael's "School of Athens" (students) is dithered behind the bento cards. Instrument Serif 400 for display, Geist for text, Geist Mono only for dates and the board strip. Small radii (2–8px). Ink and paper buttons, no lime button; lime survives as the CV-line highlight and the on-brand focus ring.

STORY: The visitor learns that tadpole reads employers' own job boards several times a day and matches each new role against their actual CV. They come to believe they will hear about the right roles while those roles are still open. They drop in their CV.

FIRST VIEWPORT: Nav, then a thin strip naming the boards tadpole checks, then the serif headline on the left with "Drop your CV" (paper) and "See a match" (ink). An example match card floats on the right over the dithered pond.

SECTIONS: How it works (serif headline left, lead right, bento of art cards: reason, deadline ruler, three steps), Where we look (bordered grid of employer names, with coverage caveat), Privacy, Close (centred serif headline over a painting that rises out of the ultramarine field, with a credits line).

FINISH: every raster carries its provenance. Sources and the rebuild command are in `scripts/dither-art.mjs`, and the footer credits both paintings.

## Unresolved
- The cards are static. A dealt or flipped card on CV drop is still open.
