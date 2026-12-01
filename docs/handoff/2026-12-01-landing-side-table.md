# Landing page: Aai's side table

- Date: 2026-12-01
- Author: Ritwik Mukherjee (with Claude)
- Lane: web
- Branch: web/landing-side-table

## What changed

- New hero for `/`: Aai's side table (`apps/web/src/features/landing/side-table/`). Ten drawn
  objects around the stamped name हालचाल; each one is a button that tells part of the story from
  the Sunita seed data. The phone opens the sample call, the block re-stamps the name, the diya
  switches the hero to Rohan's evening.
- Maya's guide pointer walks the table once on a desktop, with a "You" tag on the reader's pointer.
  Off on touch screens and under reduced motion; "Hide Maya's tour" in the top bar.
- Memories: the halftone band is replaced by a drifting strip of her stories and lines from the
  call (pauses on hover; a swipeable row on phones and under reduced motion).
- Section headings rise in once; Lenis smooth scroll on the landing page only.
- The section map now appears only after the hero, so it no longer covers Sign in.
- Footer signs off with a handwritten "See you tomorrow at 8:05. Maya".
- New tokens in `globals.css`: illustration inks (light and dark) and `font-hand` (Kalam).
- New dependencies: `lenis` (smooth scroll, 1.3.30) and `@fontsource/kalam` (5.3.0).
- Removed: the old hero, its grain shader, the halftone band and their helpers.
- Docs: EFFECTS_PLAYBOOK (new landing hero section; cursor rule relaxed for the hero only),
  DESIGN_SYSTEM (Kalam), FRONTEND_HANDOVER (route table, bundle size).

## Contract changes

- None.

## Not done or known issues

- The objects are drawn placeholders. Real photographs of real objects (cut out, same light) would
  look more premium; the layout takes them without code changes beyond swapping the art.
- "Hear a call" still plays words only. A real recording of a Maya call would make the phone ring
  true.
- `@paper-design/shaders-react` and `components/reactbits/HalftoneReveal.tsx` are no longer used by
  the landing page. Remove them if nothing else needs them.

## Next steps

- [ ] (web) Swap in real object photographs when they arrive (`side-table/art/*`).
- [ ] (web) Wire a real call recording into the sample call dialog.

## Needs from others

- (voice) A 30 to 60 second recording of a real or staged Maya call in Marathi, before the demo.

## Update, same day: photographs and the demo video

- The drawn objects are replaced by cut-out photographs (`side-table/photos/`), generated in one
  matching style and cut out of a white background. The garland across the top is a photograph too.
- The calendar prints today's date in Thane on the photograph's blank page; the pill box ticks off
  today's lid; the diya cross-fades between an unlit and a lit photograph.
- "Hear a call" is now "Watch the demo": the team's YouTube video in a dialog. Aai's phone opens the
  same video at `DEMO_VIDEO.callStartsAtSeconds` (still 0; set it to where the call starts).
- The illustration colour tokens are gone; only `--flame` and the fixed `print-*` inks remain.
