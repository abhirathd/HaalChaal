# Where UI components come from

Checked on 29 Nov 2026. Most of these libraries are shadcn registries, so one MCP server
(`shadcn`, already in `.mcp.json`) can search and install from all of them. The list of
registries the project uses is in `apps/web/components.json`.

## How the automation works

```
You: "/ui-find animated number for adherence"
  -> ui-curator agent
       -> shadcn MCP: search @shadcn, @motion-primitives, @react-bits, ... (free, unlimited)
       -> 21st MCP: search the 21st.dev catalogue (free search)
  <- shortlist of 3 with install commands
You pick one
  -> pnpm --dir apps/web exec shadcn add @motion-primitives/animated-number
  -> agent restyles it to our tokens and checks reduced motion
```

Install from the command line yourself with the same command. Always run it inside `apps/web`.

## Sources

| Source                                               | What it is good for                                                                                        | How the agent reaches it                                                                               | Cost                                               |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| **shadcn/ui**                                        | Accessible primitives: button, dialog, sheet, tabs, switch, toast                                          | shadcn MCP, `@shadcn`                                                                                  | Free                                               |
| **21st.dev**                                         | Largest catalogue (12,000+ community components, themes, logos)                                            | `21st` MCP: `search` (free), `get_component` (counts against the daily limit), `search_logo`           | Free key; small daily install limit, paid for more |
| **React Bits**                                       | Animated text, backgrounds, Grainient, Dither, HalftoneReveal, ScrollStack, LogoLoop                       | shadcn MCP, `@react-bits` (`<Name>-TS-TW`)                                                             | Free (MIT + Commons Clause)                        |
| **Motion Primitives**                                | Calm motion: text-effect, text-scramble, in-view, animated-number, spotlight, transition-panel             | shadcn MCP, `@motion-primitives`                                                                       | Free                                               |
| **EasyUI**                                           | Polished app widgets: animated-number, stat-card, notification-stack, undo-toast, stepper, calendar        | `pnpm --dir apps/web exec shadcn add Surajmaurya1/easyui/<name>`. Catalogue: easyui.site/registry.json | Free, open source                                  |
| **PaceUI**                                           | Dashboard blocks (stats, widgets, tables), Motion and GSAP components                                      | shadcn MCP, `@paceui`, `@paceui-gsap`. Their own MCP server is a Pro feature.                          | Free registry; Pro paid                            |
| **Magic UI**                                         | Marquee, number ticker, animated list, dock                                                                | shadcn MCP, `@magicui`                                                                                 | Free                                               |
| **Aceternity UI**                                    | Spotlight, card spotlight, showcase heroes                                                                 | shadcn MCP, `@aceternity`                                                                              | Free; Pro blocks paid                              |
| **Animate UI**                                       | Animated versions of Radix/shadcn primitives (tabs, switch, accordion)                                     | shadcn MCP, `@animate-ui`                                                                              | Free                                               |
| **Smooth UI, Kokonut UI, Cult UI, Kibo UI, coss ui** | Extra product components                                                                                   | shadcn MCP                                                                                             | Free                                               |
| **Tailark, Skiper UI, Fancy Components**             | Marketing sections, unusual interactions                                                                   | shadcn MCP                                                                                             | Free / mixed                                       |
| **EvilCharts**                                       | Recharts-based charts in shadcn style, for Trends                                                          | shadcn MCP, `@evilcharts`                                                                              | Free                                               |
| **shaderscn** (built on Paper Shaders)               | Grain gradient, dithering, halftone, fluted glass, paper grain blocks                                      | shadcn MCP, `@shaderscn`                                                                               | Free                                               |
| **Paper Shaders**                                    | The shader library itself: GrainGradient, MeshGradient, Dithering, HalftoneDots, PaperTexture, FlutedGlass | `pnpm --filter @haalchaal/web add @paper-design/shaders-react@<exact version>` (pin it; pre-1.0)       | Free                                               |
| **Hazeglow, dotgrain**                               | Grainy gradient blocks; dither and ASCII renders                                                           | shadcn MCP                                                                                             | Free                                               |
| **soundcn**                                          | 1,000+ short UI sounds (click, toggle, hover) as installable items                                         | shadcn MCP, `@soundcn`                                                                                 | Free                                               |

Other registries can be added any time: the full public list (600+) is at
`https://ui.shadcn.com/r/registries.json`. Add the namespace to `components.json` and the MCP
picks it up.

## Rules for picking

1. Product screens (Today, Alerts, Orders, Settings): prefer @shadcn, @animate-ui,
   @motion-primitives, EasyUI and @paceui. They are calm and accessible.
2. The demo landing page may use the showier registries (@react-bits, @aceternity, @magicui,
   @shaderscn) within the effects playbook.
3. Check what a component pulls in. GSAP, three.js and OGL are heavy; use them on the landing
   page only.
4. Every installed component is ours now. Restyle it to our tokens and fix accessibility gaps.
   Do not keep a library's default purple, neon or glass look.
5. Licences: free tiers are fine for the hackathon. Do not paste code from paid tiers into the repo.

## Setup for each teammate

1. Get a free key at https://21st.dev/mcp and add `export API_KEY_21ST=...` to your shell profile
   (`~/.zshrc` or `~/.bashrc`). Claude Code reads it from the environment, not from `.env`.
2. Open the repo in Claude Code and approve the project MCP servers when asked
   (`/mcp` shows their status).
3. Optional: the 21st CLI can write the config for you: `npx @21st-dev/cli@latest init --client claude`.
