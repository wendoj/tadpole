---

version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

## Scope

The marketing landing page (`/`, later `(marketing)/page.tsx`). Visitor mode: Persuade. This is the first surface of the Statement cards world; app screens (onboarding, matches, applications, settings) are Operate and follow Glaze's quiet rules inside the same world.

## Audience and action

UK students in any year, deciding in seconds whether tadpole is worth their CV. The one action: upload a PDF CV to get matches. Proof is shown, not claimed: example match cards with reasons and deadlines, labelled as examples. No invented users, employers, testimonials or speed figures (PRODUCT.md, Evidence on Hand).

## Direction contract

THESIS: A new role is one bold card in a solid colour field that says why it's yours and when it closes. The page refuses the jobs-board default: a search bar, a row of employer logos and a stock photo of graduates.

OWN-WORLD: Ultramarine #2B3BFF owns whole regions. Paper #FAFAF7 cards with 28px corners, flat, no shadows or gradients. Ink #0A0A0A. Lime #D4F24A appears only on the single primary action. Opportunity types carry small colour chips (coral, sky, lilac, mint). Gabarito 800 for display, set tight; Geist for text with tabular numerals for every time and date. Reasons connect to CV lines with 1.5px ink leader lines. Freshness is brightness: a card for a role posted today is full colour, and older cards fade toward ink.

STORY: The visitor learns that tadpole reads employers' own job boards several times a day and matches each new role against their actual CV. They come to believe they will hear about the right roles while those roles are still open. They drop in their CV.

FIRST VIEWPORT: A full-bleed ultramarine field. The wordmark and mascot mark sit top left; How it works, Privacy and Sign in sit top right. The headline spans the full width in two lines at about 9vw: "Roles that fit your CV, the day they open." A fanned stack of three example match cards overlaps the headline's second line at centre, tilted -6°, 0° and 5°. The top card is the CV drop zone ("Drop your CV, PDF up to 5 MB") with the lime "Find my matches" button, the only primary action. A full-width time ruler runs along the bottom edge, and leader lines pin each card's "opened" and "closes" ticks to it. A small "Example matches" label marks the cards as synthetic.

FORM: Statement cards, position 6 of 7 on the grounded list, seed:3b269b363fdf5af7. Signature interaction: dropping a CV turns the top card over to its reading state. The example reasons then re-pin by leader line to lines the student recognises from their own CV. Motion grammar: cards deal and turn in 200ms with cubic-bezier(0.2,0.8,0.2,1) and no springs. Reduced motion swaps to instant states.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Raises kept from declined challengers

- Tension column: every "why you" reason is pinned to the CV line that earns it.
- Night pond: freshness is brightness.
- Signal bench: all matches share one time axis, from opened to closes.
- Card stack: the profile is editable where it's used, so a wrong reason is fixed on the match card.
- Mixtape inlay: the daily apply cap is a visible fill that cannot overflow.

## Unresolved

- The CV drop only validates the file in the browser until upload ships (TODO(M2) in `cv-drop.tsx`).
- The header's "Drop your CV" link takes the place of "Sign in" until auth ships in M2.
