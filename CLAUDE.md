# HaalChaal for Claude Code

@AGENTS.md

## Claude Code specifics

**Start of every session:** a hook prints the branch, recent commits on `main` and the newest
handoff notes. If you are picking up someone else's work, run `/pickup` first.

**Slash commands** (in `.claude/commands/`):

| Command                                 | Use it to                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------ |
| `/pickup`                               | Catch up on what teammates pushed and what is waiting on you                         |
| `/new-endpoint <what the screen needs>` | Web lane: add an endpoint to the contract with a mock, and open an API request issue |
| `/implement-endpoint <endpoint id>`     | API or voice lane: build the server side of an endpoint                              |
| `/ui-find <what you need>`              | Search the component registries and 21st.dev, then shortlist 3 options               |
| `/ui-polish <screen>`                   | Screenshot a screen, critique it against the design system, fix it                   |
| `/review`                               | Review the current diff against AGENTS.md before a PR                                |
| `/handoff`                              | Write the handoff note for the work you just did                                     |
| `/ship`                                 | Run checks, commit, push and open the PR with the handoff filled in                  |

**Sub-agents** (in `.claude/agents/`): `ui-curator` picks components, `design-critic` reviews
screenshots, `code-reviewer` reviews diffs. Use them for second opinions; they do not edit code.

**MCP servers** (in `.mcp.json`):

- `shadcn` - searches and installs from shadcn, React Bits, Motion Primitives, Magic UI,
  Aceternity, Animate UI, PaceUI and the other registries listed in `apps/web/components.json`.
  Always run installs inside `apps/web`.
- `21st` - searches the 21st.dev catalogue (needs `API_KEY_21ST` in your shell environment).
  Free accounts have a small daily install limit: search freely, install only the chosen one.
- `playwright` - opens the running app so you can take screenshots and check your own UI.
- `context7` - current docs for React, Tailwind v4, Motion, TanStack Query, Hono and Zod.
  Use it instead of guessing an API from memory; these libraries changed recently.

**Library versions to remember:** React 19, Tailwind CSS 4 (config lives in CSS, no
`tailwind.config.js`), Zod 4, MSW 3 (`onUnhandledFrame`, not `onUnhandledRequest`),
React Router 8, Motion (`import { motion } from "motion/react"`, not `framer-motion`).

**When you build UI:** load the `haalchaal-ui` skill. When you touch the contract: load the
`haalchaal-contracts` skill.
