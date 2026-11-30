import { test } from "vitest";
import { check, proveGate } from "./harness.ts";

const page = "policy-fixture/page.html";

const html = (image: string): string =>
  `<!doctype html><html lang="en"><head><title>Probe</title></head><body><main><h1>Probe</h1>${image}</main></body></html>\n`;

test("axe fails on an image without alt text on a fixture route", () => {
  proveGate({
    id: "axe",
    clean: { [page]: html('<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Logo">') },
    violations: [{ [page]: html('<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">') }],
    commands: [{ ...check("axe"), args: ["tools/gates/axe-cli.ts", page] }],
    marker: "image-alt",
  });
});
