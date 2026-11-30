import { test } from "vitest";
import { layoutCss, stylelint, withLine } from "./fixtures.ts";
import { proveGate } from "./harness.ts";

test("no-comments-css fails on a block comment in a CSS module", () => {
  proveGate({
    id: "no-comments-css",
    clean: {},
    violations: [withLine(layoutCss, "/* explains the layout */")],
    commands: [stylelint(layoutCss)],
    marker: "[no-comments-css]",
  });
});
