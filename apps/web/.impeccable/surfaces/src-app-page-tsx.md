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

FIRST VIEWPORT: Nav, then a live proof line in mono (open UK early-careers roles and employer count, read from the jobs table), the serif headline, one lead, three promises, and on the right the real CV drop (`StartForm`) on a paper card, `#start`. The upload happens here, not on another page.

SECTIONS: Open right now (a live tracker of the newest real roles with type filters and counts; the "Why you" column is locked behind "Drop your CV to see"), Every match says why (three points beside the example match card on the dithered School of Athens), Where we look (employer grid and coverage caveat), Privacy, Close (mascot, serif headline, CTA back to `#start`, painting rising out of the ultramarine).

COMPETITORS (Nov 2026 pass): Trackr leads with tracker tables of real programmes; Simplify with "fresh roles added today" and a single CTA; HigherIn with loud, student-facing type. tadpole takes the live list and the single CTA, and keeps its calmer voice. It does not take their star ratings, user counts or testimonials (PRODUCT.md, no-invention rule).

DATA: every number comes from `getOpenBoard()` in `src/lib/board.ts`, revalidated every 10 minutes. If the database is unreachable the proof line and the board are hidden, and the rest of the page still renders.

FINISH: every raster carries its provenance. Sources and the rebuild command are in `scripts/dither-art.mjs`, and the footer credits both paintings.

## Unresolved
- The cards are static. A dealt or flipped card on CV drop is still open.
