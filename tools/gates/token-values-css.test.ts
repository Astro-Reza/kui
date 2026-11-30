import { test } from "vitest";
import { layoutCss, stylelint } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

const rule = (declaration: string): string => `.probe {\n  ${declaration}\n}\n`;

test("INV-D1 token-values-css fails on color: #fff, padding: 12px, transition: all and px, rem or em lengths", () => {
  proveGate({
    id: "token-values-css",
    clean: { [layoutCss]: rule("color: var(--color-text-primary);") },
    violations: [
      { [layoutCss]: rule("color: #fff;") },
      { [layoutCss]: rule("padding: 12px;") },
      { [layoutCss]: rule("transition: all;") },
      { [layoutCss]: rule("width: 12px;") },
      { [layoutCss]: rule("border: 1px solid var(--color-text-primary);") },
      { [layoutCss]: rule("outline: 2px solid var(--color-text-primary);") },
      { [layoutCss]: rule("font: 12px/1 var(--font-family-sans);") },
      { [layoutCss]: rule("margin: calc(var(--space-grid-4) + 1rem);") },
      { [layoutCss]: rule("height: 2em;") },
    ],
    commands: [stylelint(layoutCss)],
    marker: "[token-values-css]",
  });
});
