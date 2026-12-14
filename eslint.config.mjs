// ESLint (flat config): recomendado do JS + plugin do Cypress; formatação fica com o Prettier.
import js from "@eslint/js";
import globals from "globals";
import cypress from "eslint-plugin-cypress";
import prettier from "eslint-config-prettier";

export default [
  {
    ignores: [
      "node_modules/",
      "cypress-cache/",
      "cypress/reports/",
      "cypress/_debug/",
      "cypress/screenshots/",
      "cypress/videos/",
      "performance/resultados/",
    ],
  },
  js.configs.recommended,
  { files: ["cypress/**/*.js"], ...cypress.configs.recommended },
  {
    files: ["cypress/**/*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: { ...globals.browser, ...globals.mocha } },
  },
  // Rodam no Node (config, plugins e scripts).
  {
    files: ["cypress.config.js", "cypress/plugins/**/*.js", "scripts/**/*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "commonjs", globals: globals.node },
  },
  {
    files: ["cypress/**/*.js"],
    rules: { "cypress/no-unnecessary-waiting": "warn", "cypress/unsafe-to-chain-command": "warn" },
  },
  { rules: { "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }] } },
  prettier,
];
