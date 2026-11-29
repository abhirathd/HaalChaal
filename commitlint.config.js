/**
 * Commit format: type(scope): summary
 * Example: feat(web): show medicine status on Today
 */
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      ["web", "api", "voice", "contracts", "design", "docs", "ci", "repo", "deps"],
    ],
    "scope-empty": [2, "never"],
    "subject-case": [0],
  },
};
