// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "storybook-static/**",
    // Claude Design sync: generated output, staged scripts, reference build
    "ds-bundle/**",
    ".ds-sync/**",
    ".design-sync/sb-reference/**",
    ".design-sync/.cache/**",
    "playwright-report/**",
    "playwright-report-storybook/**",
    "test-results/**",
  ]),
  // Playwright fixtures call `use()`, which the React hooks rule mistakes for a hook.
  { files: ["e2e/**"], rules: { "react-hooks/rules-of-hooks": "off" } },
  ...storybook.configs["flat/recommended"]
]);

export default eslintConfig;
