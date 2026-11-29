---
description: Screenshot a screen, critique it against the design system, then fix it
argument-hint: <route or screen, e.g. /p/par_sunita/today>
---

Polish the screen: $ARGUMENTS

1. Make sure the app is running (`pnpm dev`; the web app is on http://localhost:5173).
2. With the `playwright` MCP, open the route and take full-page screenshots at 1360px and 390px wide,
   in light mode and with `document.documentElement.classList.add("dark")`.
3. Give the screenshots and `docs/design/DESIGN_SYSTEM.md` to the `design-critic` sub-agent.
4. Fix the top issues it reports, highest impact first: hierarchy, spacing rhythm, alignment,
   type scale, colour use, empty and error states, copy. Change only what the critique supports.
5. Re-screenshot and compare. Stop when the critic has no "must fix" items left.
6. Summarise what changed in 3 to 5 bullets.
