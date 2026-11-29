---
description: Write the handoff note for the work just done, so a teammate or agent can continue
argument-hint: <short topic, e.g. "today screen">
---

Write a handoff note for: $ARGUMENTS

1. Run `pnpm handoff "$ARGUMENTS"` to create the dated file from the template.
2. Fill every section from facts, not memory:
   - `git log origin/main..HEAD --oneline` and `git diff origin/main --stat` for what changed.
   - `pnpm contracts:status` for the endpoint table.
   - Anything that is unfinished, mocked, hard-coded or known to be wrong goes under "Not done".
3. "Next steps" are concrete tasks someone else could start in 10 minutes, each naming the lane.
4. "Needs from others" names the lane and the exact thing (endpoint id, design decision, key).
5. Keep it under 40 lines. Plain sentences. No marketing tone.
6. Stage the note with the rest of the work; it ships in the same PR.
