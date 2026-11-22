# Hero polish, stickers, and the brand kit everywhere

Status: building. The user accepted every default.

## Hero

- The heading spans the full width on two balanced lines: "Roles that fit your CV," then "the day they open." in the grey continuation. The intro and the upload panel sit side by side underneath.
- An "Updated" line under the intro: a pulsing green dot, then "76 open roles · Updated 12 min ago". The time comes from the latest `crawl_runs.finished_at`. If no crawl finished in the last 24 hours, the line reads "Checked several times a day" and the dot does not pulse.

## Stickers (trazo-stickers, MIT)

- Three or four in the hero only, in Trazo's own crayon colours:
  - a curly arrow pointing at the upload, with a hand-written note "drop it here";
  - a sparkle beside the highlighted "your CV,";
  - a school sticker (backpack or notebook) tucked behind a corner of the upload panel.
- Never the "characters" set (Spider-Man, Stitch, Woody): those are other companies' characters.
- No tadpole sticker is drawn. The pond idea is carried by a sea bubble or waves if needed.
- Motion: each pops in once on load, the arrow draws in, a sticker wiggles 4° on hover. No loops. Under reduced motion they rest.
- Hidden from screen readers, and hidden below md where space is short, except the sparkle.

## Employer grid

Names stay, with no logos. Each cell pairs the name with its applicant tracking system as text ("Lever"), from `companies.ats_type`.

## The brand kit everywhere

- The `.world-brand` overrides become the `@theme` defaults, and the class is deleted.
- `go` and `confirm` buttons become `primary` (ultramarine). Green stays a status colour only.
- Every app screen is checked at 1440 and 390: matches, start, settings, login, first match, confirm, components preview.
- DESIGN.md drops its "landing only" status note.

## Out of scope

Logo changes, Microsoft sign-in, new app features.
