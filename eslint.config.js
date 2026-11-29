import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/coverage/**",
      "apps/web/public/mockServiceWorker.js",
      "apps/web/src/components/ui/**",
      // Vendored from component registries (docs/design/UI_SOURCES.md), like components/ui.
      "apps/web/src/components/{easyui,evilcharts,animate-ui,paceui,reactbits}/**",
      "apps/web/src/lib/sounds/**",
      "apps/web/src/lib/{motion-tokens,dashboard-chart-utils}.ts",
      "apps/web/src/lib/{chart-primitives,get-strict-context}.tsx",
      "apps/web/src/hooks/{use-auto-height,use-controlled-state}.tsx",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  {
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-console": ["warn", { allow: ["warn", "error", "info", "table"] }],
      eqeqeq: ["error", "always"],
      "prefer-const": "error",
      "max-lines": ["warn", { max: 300, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["apps/web/**/*.{ts,tsx}"],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },
  {
    // The router module exports a route table, not components.
    files: ["apps/web/src/app/router.tsx"],
    rules: { "react-refresh/only-export-components": "off" },
  },
  {
    files: ["apps/api/**/*.ts", "packages/**/*.ts", "scripts/**/*.mjs", "*.js"],
    languageOptions: { globals: globals.node },
  },
);
