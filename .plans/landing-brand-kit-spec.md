# Landing page on the brand kit

Status: building the landing page only. The app follows once the renders are approved.

## Why

The paper.design pass used warm bone greys and Figtree. The logo's own kit (`docs/brand/brand.json`) is cool: ultramarine `#2B3BFF`, paper `#FAFAF7`, blue-grey `#575A73`, pale blue `#DADEFF`, lime `#D4F24A`, and Gabarito. The two clash, so the page reads as paper.design with a tadpole logo on it.

## Decisions (defaults the user accepted)

1. The primary button is ultramarine with white text (6.6:1).
2. The Constable painting leaves the landing hero. The hero visual is a solid ultramarine panel holding the product window. The painting stays on `/start` and in the app sidebar.
3. Only the logo's colours and font are adopted. The mark's shapes are not used as decoration.
4. Landing page first, scoped with a `.world-brand` class that overrides the role tokens. The app keeps its tokens until the user approves the renders.
5. Traffic is assumed to come mostly from social media, so the hero is short and the live roles list comes straight after it.
6. Lime is a quiet highlight only: the "why you" CV line and text selection.

## Kept from paper.design

Two-tone headings, hairline borders, product-window screenshots with the product shadow, 4/8/24px corners, no gradients, the line grid as corner decoration.

## Tokens under `.world-brand`

| Role                       | Value                      | Contrast on paper                                  |
| -------------------------- | -------------------------- | -------------------------------------------------- |
| page                       | `#FAFAF7`                  |                                                    |
| raised                     | `#FFFFFF`                  |                                                    |
| sunken                     | `#F0F1F5`                  |                                                    |
| tint surface               | `#DADEFF`                  |                                                    |
| fg                         | `#14152B`                  | 17.1                                               |
| fg-subtle                  | `#575A73`                  | 6.5                                                |
| fg-faint                   | `#62657D`                  | ≥ 4.5 on paper, white and sunken; not used on tint |
| fg-muted (large text only) | cool grey, ≥ 3:1           |                                                    |
| line                       | `#E2E3EA`                  |                                                    |
| action-primary, selected   | `#2B3BFF`, hover `#1C27C9` | white on it 6.6                                    |

## Type

Gabarito for display, headline, title, card-title and big numbers. Geist for body, labels and UI. Mono stays Geist Mono.

## Page order

1. Hero: headline, lead, ultramarine CTA, ghost link, a proof line from live data ("N open roles from M employers"), then the ultramarine panel with the start form and live peek.
2. Open right now (the live board).
3. Whatever year you're in (families).
4. Every match says why.
5. Your CV stays yours.
6. FAQ, from facts in PRODUCT.md and existing copy only.
7. Close: an ultramarine band with the final CTA.

## Motion (subtle)

- Hero text, CTA and panel enter staggered 100ms apart: opacity, 4px blur, 12px rise, 300ms ease-out. Movement only under `prefers-reduced-motion: no-preference`.
- Nothing else animates. A count-up is skipped: a number that changes while you read it costs trust and needs a client component.

## Honesty

No invented users, testimonials, logos or metrics (PRODUCT.md). Every number comes from `getOpenBoard()`. The FAQ never mentions pricing beyond the existing "Free, and no account needed", because a paid tier is still undecided.

## Out of scope

The app screens, DESIGN.md (rewritten after approval), new dependencies, the logo itself.
