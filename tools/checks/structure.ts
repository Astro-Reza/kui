import { CST, Lexer } from "yaml";
import { generateAt, tokensCssPath, tokensTsPath } from "../tokens/generate.ts";
import { exists, isSymlinkTo, read, section, tableRows, walk, type Check, type Failures } from "./context.ts";

export const featureShape: Check = {
  id: "feature-shape",
  run: ({ root }) => {
    const failures: Failures = [];
    const files = walk(root, "src/web/features");
    const features = new Set(files.map((file) => file.split("/")[3]).filter((name) => name !== undefined));
    for (const feature of features) {
      const own = files.filter((file) => file.startsWith(`src/web/features/${feature}/`));
      if (!own.includes(`src/web/features/${feature}/index.ts`)) {
        failures.push(`features/${feature} has no index.ts`);
      }
      if (!own.some((file) => file.endsWith(".test.tsx"))) {
        failures.push(`features/${feature} has no *.test.tsx`);
      }
      for (const file of own) {
        const depth = file.split("/").length;
        if (depth > 5 && file.endsWith("/index.ts")) {
          failures.push(`${file} makes a nested feature folder`);
        }
      }
    }
    for (const file of walk(root, "src")) {
      if (/(^|\/)features\//.test(file) && !file.startsWith("src/web/features/")) {
        failures.push(`${file} is in a features folder outside src/web/features`);
      }
    }
    return failures;
  },
};

const allowedMarkdown = new Set([
  "README.md",
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  "docs/PRD.md",
  "docs/SDD.md",
  "docs/TSD.md",
  "docs/DESIGN.md",
  ".github/pull_request_template.md",
  "src/web/server/adapters/mock/seed/README.md",
]);

export const markdownAllowlist: Check = {
  id: "markdown-allowlist",
  run: ({ root }) =>
    walk(root)
      .filter((file) => /\.md$/i.test(file))
      .filter((file) => !allowedMarkdown.has(file) && !file.startsWith(".agents/"))
      .map((file) => `${file} is not an allowed markdown file`),
};

const lineCommentFiles = [".npmrc", ".gitignore", ".prettierignore", ".node-version"];

const yamlComments = (source: string): number => {
  let count = 0;
  for (const token of new Lexer().lex(source)) {
    if (CST.tokenType(token) === "comment") count++;
  }
  return count;
};

export const noCommentsConfig: Check = {
  id: "no-comments-config",
  run: ({ root }) => {
    const failures: Failures = [];
    for (const file of walk(root)) {
      const name = file.split("/").at(-1) ?? file;
      if (/\.ya?ml$/.test(name)) {
        const count = yamlComments(read(root, file));
        if (count > 0) failures.push(`${file} has ${String(count)} comment(s)`);
      } else if (name.endsWith(".json")) {
        try {
          JSON.parse(read(root, file));
        } catch {
          failures.push(`${file} is not plain JSON (comments or trailing commas)`);
        }
      } else if (lineCommentFiles.includes(name)) {
        const lines = read(root, file).split("\n");
        lines.forEach((line, index) => {
          if (/^\s*[#;]/.test(line)) failures.push(`${file}:${String(index + 1)} is a comment`);
        });
      }
    }
    return failures;
  },
};

const pointers: readonly (readonly [string, string])[] = [
  ["CLAUDE.md", "AGENTS.md"],
  ["GEMINI.md", "AGENTS.md"],
  [".claude/rules", "../.agents/rules"],
  [".agent/rules", "../.agents/rules"],
];

export const agentPointers: Check = {
  id: "agent-pointers",
  run: ({ root }) => {
    const required = exists(root, ".agents/skills")
      ? [...pointers, [".claude/skills", "../.agents/skills"] as const]
      : pointers;
    return required
      .filter(([path, target]) => !isSymlinkTo(root, path, target))
      .map(([path, target]) => `${path} must be a symlink to ${target}`);
  },
};

export const tokensFresh: Check = {
  id: "tokens-fresh",
  run: ({ root }) => {
    const generated = generateAt(root);
    const failures: Failures = [];
    if (!exists(root, tokensCssPath) || read(root, tokensCssPath) !== generated.css) {
      failures.push(`${tokensCssPath} differs from design/tokens.json; run pnpm tokens (INV-D2)`);
    }
    if (!exists(root, tokensTsPath) || read(root, tokensTsPath) !== generated.ts) {
      failures.push(`${tokensTsPath} differs from design/tokens.json; run pnpm tokens (INV-D2)`);
    }
    return failures;
  },
};

const workspaceManifests = [
  "package.json",
  "src/core/package.json",
  "src/web/package.json",
  "tools/package.json",
];

const dependencyFields = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];

const documentedDependencies = (root: string): Set<string> => {
  const rows = tableRows(section(read(root, "docs/TSD.md"), /^## 3\. /));
  return new Set(
    rows.flatMap((row) =>
      (row[0] ?? "")
        .split(",")
        .map((name) => name.replace(/`/g, "").trim())
        .filter((name) => name !== ""),
    ),
  );
};

export const depsDocumented: Check = {
  id: "deps-documented",
  run: ({ root }) => {
    const documented = documentedDependencies(root);
    const failures: Failures = [];
    for (const manifest of workspaceManifests.filter((path) => exists(root, path))) {
      const json = JSON.parse(read(root, manifest)) as Record<string, Record<string, string> | undefined>;
      for (const field of dependencyFields) {
        for (const [name, version] of Object.entries(json[field] ?? {})) {
          if (version.startsWith("workspace:")) continue;
          if (!documented.has(name)) {
            failures.push(`${manifest} ${field} ${name} has no reason in TSD section 3`);
          }
        }
      }
    }
    return failures;
  },
};

const catalogueIds = (root: string): Set<string> => {
  const rows = tableRows(section(read(root, "docs/TSD.md"), /^## 12\. /));
  return new Set(rows.map((row) => (row[0] ?? "").replace(/`/g, "").trim()).filter((id) => id !== ""));
};

interface Correction {
  readonly gate?: unknown;
  readonly reason?: unknown;
}

export const correctionsGated: Check = {
  id: "corrections-gated",
  run: ({ root }) => {
    const ids = catalogueIds(root);
    const parsed = JSON.parse(read(root, "gates/corrections.json")) as unknown;
    if (!Array.isArray(parsed)) return ["gates/corrections.json must be an array"];
    return (parsed as Correction[]).flatMap((entry, index) => {
      if (entry.gate === null) {
        return typeof entry.reason === "string" && entry.reason.trim() !== ""
          ? []
          : [`entry ${String(index)} has "gate": null without a reason`];
      }
      if (typeof entry.gate !== "string" || !ids.has(entry.gate)) {
        return [`entry ${String(index)} names unknown gate ${JSON.stringify(entry.gate)}`];
      }
      return [];
    });
  },
};
