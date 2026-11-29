---
description: Find the best ready-made component for a UI need across shadcn registries and 21st.dev
argument-hint: <what you need, e.g. "animated number for adherence percent">
---

Find components for: $ARGUMENTS

Load the `haalchaal-ui` skill. Then delegate the search to the `ui-curator` sub-agent and give it:
the need, the screen it is for, and the relevant part of `docs/design/DESIGN_SYSTEM.md`.

The curator must:

1. Search the shadcn MCP across the configured registries (`search_items_in_registries`;
   start with @shadcn, @motion-primitives, @animate-ui, @react-bits, @magicui, @paceui, @smoothui,
   @kokonutui; for charts @evilcharts; for texture @shaderscn, @hazeglow, @dotgrain;
   for sound @soundcn). EasyUI installs by GitHub address: `Surajmaurya1/easyui/<name>`.
2. Search 21st.dev with the `21st` MCP `search` tool (free). Do NOT call `get_component` yet.
3. Return a shortlist of 3, each with: source and install command, dependencies it adds,
   bundle cost, accessibility and reduced-motion support, and how much restyling it needs to fit
   our tokens. Recommend one.

Show me the shortlist. After I pick, install it inside `apps/web`
(`pnpm --dir apps/web exec shadcn add <item>`, or 21st `get_component` for a 21st item),
then restyle it to our tokens: replace hard-coded colours, fonts, radii and shadows with
our Tailwind tokens, and add `prefers-reduced-motion` handling if missing.
