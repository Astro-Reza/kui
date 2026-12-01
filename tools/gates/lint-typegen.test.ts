import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { test } from "vitest";
import { original, proveGate } from "./harness.ts";

const pnpm =
  (process.env["PATH"] ?? "")
    .split(delimiter)
    .map((directory) => join(directory, "pnpm"))
    .find((candidate) => existsSync(candidate)) ?? "pnpm";

const page = "src/web/app/probe/page.tsx";

const probe = [
  'export default async function ProbePage(props: PageProps<"/probe">) {',
  "  const params = await props.searchParams;",
  "  return <main>{Object.keys(params).length}</main>;",
  "}",
  "",
].join("\n");

const withoutTypegen = original("package.json").replace(
  '"lint:ts": "pnpm --filter @kui/web typegen && eslint',
  '"lint:ts": "eslint',
);

test("lint-typegen generates Next route types before ESLint, so a route's PageProps resolves on a clean checkout", () => {
  proveGate({
    id: "lint-typegen",
    clean: { [page]: probe },
    violations: [{ "package.json": withoutTypegen }],
    commands: [{ bin: pnpm, args: ["run", "lint:ts"] }],
    marker: "@typescript-eslint/no-unsafe",
  });
});
