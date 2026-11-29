---
name: haalchaal-ui
description: Design rules, tokens, component sourcing and motion/texture/sound rules for the HaalChaal web app. Use before building, restyling or polishing any screen or component in apps/web.
---

# Building HaalChaal UI

Read these three files before you write UI code; they are short:

1. `docs/design/DESIGN_SYSTEM.md` - palette, type, spacing, layout, copy.
2. `docs/design/EFFECTS_PLAYBOOK.md` - which of the 20 "less AI-made" effects to use, where, and how.
3. `docs/design/UI_SOURCES.md` - where components come from and how to install them.

## Order of work for a new screen

1. **Data first.** Confirm the endpoint exists in the contract and the mock returns realistic data.
2. **Wireframe in words.** Write the layout as a short ASCII sketch in the chat: what the reader
   sees first, second, third. One focal element per screen.
3. **Source components.** Use `/ui-find` (or the `ui-curator` agent) for anything beyond basic
   shadcn primitives. Install inside `apps/web`.
4. **Restyle to tokens.** Replace every hard-coded colour, font, radius and shadow with our
   Tailwind tokens (`bg-paper`, `text-ink-soft`, `border-line`, `bg-tulsi-soft`, `font-display`...).
5. **States.** Loading (skeleton shaped like the content), empty (what to do next), error (what went
   wrong and a retry).
6. **Look at it.** `/ui-polish <route>`: screenshots at 1360px and 390px, light and dark.

## Non-negotiables

- Colour has meaning: tulsi = fine, haldi = look at this, sindoor = urgent, neel = action/brand.
- Martel for headings, Mukta for everything else. No other fonts.
- Body text 17px on desktop, never below 16px. Line length under 75 characters.
- Motion answers a user's action or marks one moment per screen. Always honour reduced motion.
- No identical card grids, gradient washes, uppercase eyebrow labels, emoji or "→" in buttons.
- Sound is off by default and only plays after a user gesture.
