/**
 * Creates a dated handoff note from the template and prints its path.
 * Usage: pnpm handoff "today screen"
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const topic = process.argv.slice(2).join(" ").trim() || "work update";

const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
};

const author = git("config", "user.name") || "unknown";
const branch = git("branch", "--show-current") || "unknown";
const lane = branch.includes("/") ? branch.split("/")[0] : "repo";
const date = new Date().toISOString().slice(0, 10);
const slug = topic
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const file = join(root, "docs", "handoff", `${date}-${lane}-${slug}.md`);
if (existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}

const template = readFileSync(join(root, "docs", "handoff", "TEMPLATE.md"), "utf8");
const note = template
  .replace("{{title}}", topic.charAt(0).toUpperCase() + topic.slice(1))
  .replace("{{date}}", date)
  .replace("{{author}}", author)
  .replace("{{lane}}", lane)
  .replace("{{branch}}", branch);

writeFileSync(file, note);
console.info(`Created ${file}`);
