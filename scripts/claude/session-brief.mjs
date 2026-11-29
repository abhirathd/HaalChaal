/**
 * Claude Code SessionStart hook. Whatever this prints is added to the agent's context,
 * so every session starts knowing the branch, what teammates pushed, and the latest handoffs.
 */
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

function git(...args) {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

const branch = git("branch", "--show-current") || "(detached)";
const mainRef = git("rev-parse", "--verify", "--quiet", "origin/main") ? "origin/main" : "main";
const recent = git("log", mainRef, "-8", "--pretty=format:- %h %s (%an, %ar)");
const behind = branch === "main" ? "" : git("rev-list", "--count", `HEAD..${mainRef}`);

const handoffDir = join(root, "docs", "handoff");
function latestNotes(count) {
  try {
    return readdirSync(handoffDir)
      .filter((name) => /^\d{4}-\d{2}-\d{2}/.test(name))
      .sort()
      .reverse()
      .slice(0, count);
  } catch {
    return [];
  }
}
const notes = latestNotes(4);

const lines = [
  "## HaalChaal session brief",
  `Branch: ${branch}${behind && behind !== "0" ? ` (${behind} commits behind ${mainRef}; consider rebasing)` : ""}`,
  "",
  `Recent commits on ${mainRef}:`,
  recent || "- none yet",
  "",
  "Latest handoff notes (read the ones that touch your lane):",
  ...(notes.length > 0 ? notes.map((name) => `- docs/handoff/${name}`) : ["- none yet"]),
  "",
  "Run /pickup for a full catch-up, or `pnpm contracts:status` to see which endpoints are built.",
];

process.stdout.write(`${lines.join("\n")}\n`);
