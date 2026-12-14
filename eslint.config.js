// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    // Edge functions run on Deno (jsr: imports), not in the app bundle.
    ignores: ["dist/*", "supabase/functions/**"],
  },
  {
    // Build scripts run in Node.
    files: ["scripts/**/*.{js,mjs,cjs}"],
    languageOptions: { globals: { Buffer: "readonly", process: "readonly", __dirname: "readonly" } },
  },
]);
