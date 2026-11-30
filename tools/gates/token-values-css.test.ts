import { test } from "vitest";
import { layoutCss, stylelint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const rule = (declaration: string): string => `.probe {\n  ${declaration}\n}\n`;

test("INV-D1 token-values-css fails on color: #fff, padding: 12px and transition: all", () => {
  proveGate({
    id: "token-values-css",
    clean: { [layoutCss]: rule("color: var(--color-text-primary);") },
    violations: [
      { [layoutCss]: rule("color: #fff;") },
      { [layoutCss]: rule("padding: 12px;") },
      { [layoutCss]: rule("transition: all;") },
    ],
    commands: [stylelint(layoutCss)],
    marker: "[token-values-css]",
  });
});
