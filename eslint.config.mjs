import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import playwright from "eslint-plugin-playwright";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import { local } from "./tools/eslint-plugin-local/index.ts";

const timerGlobals = ["setTimeout", "setInterval", "requestAnimationFrame", "requestIdleCallback"].map(
  (name) => ({ name, message: `[no-timers] ${name} is banned. Find the cause; never wait or poll.` }),
);

const timerProperties = ["window", "globalThis", "self"].flatMap((object) =>
  ["setTimeout", "setInterval", "requestAnimationFrame", "requestIdleCallback"].map((property) => ({
    object,
    property,
    message: `[no-timers] ${object}.${property} is banned. Find the cause; never wait or poll.`,
  })),
);

const pollingSyntax = {
  selector: "Property[key.name=/^(refreshInterval|refetchInterval|pollInterval)$/]",
  message: "[no-polling] Polling options are banned. Find the cause; never retry, wait or poll.",
};

const determinismSyntax = [
  {
    selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
    message: "[determinism] Date.now() is banned in src. Use the injected Clock.",
  },
  {
    selector: "NewExpression[callee.name='Date'][arguments.length=0]",
    message: "[determinism] new Date() without an argument is banned in src. Use the injected Clock.",
  },
  {
    selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']",
    message: "[determinism] Math.random() is banned in src. Use seeded fixtures.",
  },
];

const tokenValuesTsxSyntax = [
  {
    selector: "JSXAttribute[name.name='style']",
    message: "[token-values-tsx] Inline style attributes are banned. Use a CSS module with tokens (INV-D1).",
  },
  {
    selector: "Literal[value=/#[0-9a-fA-F]{3,8}\\b|\\b\\d+(\\.\\d+)?(px|rem|em)\\b|\\b(rgba?|hsla?)\\(/]",
    message: "[token-values-tsx] Literal design values are banned. Use tokens (INV-D1).",
  },
  {
    selector:
      "TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\\b|\\b\\d+(\\.\\d+)?(px|rem|em)\\b|\\b(rgba?|hsla?)\\(/]",
    message: "[token-values-tsx] Literal design values are banned. Use tokens (INV-D1).",
  },
];

const coreRestrictedImports = {
  paths: [
    { name: "react", message: "[core-no-react] core imports no framework." },
    { name: "next", message: "[core-no-io] core imports no framework." },
    { name: "better-auth", message: "[core-no-io] core imports no I/O package." },
    { name: "drizzle-orm", message: "[core-no-io] core imports no I/O package." },
    { name: "@kui/web", message: "[core-not-to-web] core never imports web." },
  ],
  patterns: [
    { group: ["react/*", "react-dom", "react-dom/*"], message: "[core-no-react] core imports no framework." },
    { group: ["next/*"], message: "[core-no-io] core imports no framework." },
    { group: ["node:*"], message: "[core-no-io] core imports no Node built-in." },
    { group: ["@libsql/*", "drizzle-orm/*"], message: "[core-no-io] core imports no I/O package." },
    { group: ["**/web/**", "@kui/web/*"], message: "[core-not-to-web] core never imports web." },
  ],
};

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/.tsbuild/**",
      "coverage/**",
      "reports/**",
      "test-results/**",
      "playwright-report/**",
      "**/next-env.d.ts",
      "tools/bombadil/**",
    ],
  },
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
    },
  },
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ["*.config.ts"] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": true,
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": true,
        },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/no-floating-promises": "error",
    },
  },
  {
    files: ["**/*.{mjs,cjs,js}"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: { module: "readonly", require: "readonly", process: "readonly" },
    },
  },
  {
    plugins: { local },
    rules: {
      "local/no-comments": "error",
      "local/no-retry": "error",
      "local/action-through-guard": "error",
      "local/feature-public-entry": "error",
      "no-restricted-globals": ["error", ...timerGlobals],
      "no-restricted-properties": ["error", ...timerProperties],
      "no-restricted-syntax": ["error", pollingSyntax],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", pollingSyntax, ...determinismSyntax],
    },
  },
  {
    files: ["src/web/server/clock.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        pollingSyntax,
        ...determinismSyntax.filter(({ selector }) => selector.includes("Math")),
      ],
    },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", pollingSyntax, ...determinismSyntax, ...tokenValuesTsxSyntax],
    },
  },
  {
    files: ["src/core/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", coreRestrictedImports],
    },
  },
  {
    files: ["src/web/**/*.{ts,tsx}"],
    extends: [
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      reactHooks.configs.flat.recommended,
    ],
    plugins: { "@next/next": nextPlugin },
    settings: { react: { version: "19" }, next: { rootDir: "src/web" } },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },
  {
    files: ["src/web/features/auth/actions.ts"],
    rules: { "local/action-through-guard": "off" },
  },
  {
    files: ["playwright/**/*.ts"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ["**/*.e2e.ts"],
    extends: [playwright.configs["flat/recommended"]],
    rules: {
      "playwright/no-wait-for-timeout": "error",
      "playwright/no-force-option": "error",
      "playwright/no-skipped-test": "error",
      "playwright/no-focused-test": "error",
    },
  },
);
