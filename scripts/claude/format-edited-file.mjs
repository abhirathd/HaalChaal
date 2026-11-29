/**
 * Claude Code PostToolUse hook: formats the file an agent just wrote,
 * so agent-written code always matches the repo style.
 * Reads the hook payload from stdin; never blocks the agent on failure.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const FORMATTABLE = /\.(ts|tsx|js|mjs|json|css|md|ya?ml)$/;

try {
  const payload = JSON.parse(readFileSync(0, "utf8"));
  const filePath = payload?.tool_input?.file_path;

  if (typeof filePath === "string" && FORMATTABLE.test(filePath)) {
    execFileSync("pnpm", ["exec", "prettier", "--write", "--log-level", "warn", filePath], {
      cwd: process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
      stdio: "ignore",
      shell: process.platform === "win32",
    });
  }
} catch {
  // Formatting is a convenience. Lint-staged and CI still enforce it.
}
