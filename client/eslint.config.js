import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

const browserGlobals = Object.fromEntries(
  [
    "AbortSignal", "Element", "HTMLElement", "Image", "IntersectionObserver", "MutationObserver",
    "ResizeObserver", "TextEncoder", "URL", "URLSearchParams", "cancelAnimationFrame", "clearTimeout",
    "console", "crypto", "document", "fetch", "localStorage", "navigator", "performance",
    "requestAnimationFrame", "sessionStorage", "setTimeout", "window", "__ADMIN_ROUTE_HASH__",
  ].map((name) => [name, "readonly"])
);

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [js.configs.recommended, reactHooks.configs["recommended-latest"], reactRefresh.configs.vite],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: browserGlobals,
    },
    rules: {
      "react-refresh/only-export-components": "off",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_|^[A-Z]", varsIgnorePattern: "^[A-Z_]|^motion$" }],
    },
  },
  {
    files: ["vite.config.js"],
    languageOptions: { globals: { process: "readonly" } },
  },
]);
