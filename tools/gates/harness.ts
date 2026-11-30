import { spawnSync } from "node:child_process";
import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

type Content = string | { readonly symlink: string } | null;

export type FileSet = Readonly<Record<string, Content>>;

export interface Command {
  readonly bin: string;
  readonly args: readonly string[];
  readonly cwd?: string;
  readonly env?: Readonly<Record<string, string>>;
}

export interface GateProof {
  readonly id: string;
  readonly clean: FileSet;
  readonly violations: readonly FileSet[];
  readonly commands: readonly Command[];
  readonly marker: string;
}

interface RunResult {
  readonly exit: number;
  readonly output: string;
}

const skipped = new Set([
  "node_modules",
  ".git",
  ".next",
  ".tsbuild",
  "coverage",
  "reports",
  "test-results",
  "playwright-report",
]);

const workspaceDirectories = ["src/core", "tools"];

export const original = (path: string): string => readFileSync(join(repoRoot, path), "utf8");

const linkWebModules = (sandbox: string): void => {
  const source = join(repoRoot, "src/web/node_modules");
  const target = join(sandbox, "src/web/node_modules");
  mkdirSync(join(target, "@kui"), { recursive: true });
  for (const entry of readdirSync(source)) {
    if (entry === "@kui") continue;
    symlinkSync(join(source, entry), join(target, entry));
  }
  symlinkSync("../../../core", join(target, "@kui/core"));
};

const createSandbox = (): string => {
  const sandbox = mkdtempSync(join(tmpdir(), "kui-gate-"));
  cpSync(repoRoot, sandbox, {
    recursive: true,
    verbatimSymlinks: true,
    filter: (path) => !skipped.has(path.split("/").at(-1) ?? ""),
  });
  symlinkSync(join(repoRoot, "node_modules"), join(sandbox, "node_modules"));
  for (const directory of workspaceDirectories) {
    symlinkSync(join(repoRoot, directory, "node_modules"), join(sandbox, directory, "node_modules"));
  }
  linkWebModules(sandbox);
  return sandbox;
};

const writeFiles = (sandbox: string, files: FileSet): void => {
  for (const [path, content] of Object.entries(files)) {
    const full = join(sandbox, path);
    if (lstatSync(full, { throwIfNoEntry: false }) !== undefined) rmSync(full, { recursive: true });
    if (content === null) continue;
    mkdirSync(dirname(full), { recursive: true });
    if (typeof content === "string") {
      writeFileSync(full, content);
    } else {
      symlinkSync(content.symlink, full);
    }
  }
};

const restoreOriginals = (sandbox: string, files: FileSet): void => {
  const originals: Record<string, Content> = {};
  for (const path of Object.keys(files)) {
    const source = join(repoRoot, path);
    const stat = lstatSync(source, { throwIfNoEntry: false });
    if (stat === undefined) {
      originals[path] = null;
    } else if (stat.isSymbolicLink()) {
      originals[path] = { symlink: readlinkSync(source) };
    } else {
      originals[path] = readFileSync(source, "utf8");
    }
  }
  writeFiles(sandbox, originals);
};

const execute = (sandbox: string, commands: readonly Command[]): RunResult => {
  let output = "";
  for (const command of commands) {
    const bin = isAbsolute(command.bin) ? command.bin : join(sandbox, command.bin);
    const result = spawnSync(bin, command.args, {
      cwd: join(sandbox, command.cwd ?? ""),
      encoding: "utf8",
      env: { ...process.env, CI: "1", FORCE_COLOR: "0", NO_COLOR: "1", ...command.env },
      maxBuffer: 64 * 1024 * 1024,
    });
    output += `${result.stdout}${result.stderr}${result.error?.message ?? ""}`;
    const exit = result.status ?? 1;
    if (exit !== 0) return { exit, output };
  }
  return { exit: 0, output };
};

export const bin = (name: string, ...args: string[]): Command => ({ bin: `node_modules/.bin/${name}`, args });

export const check = (id: string, env: Readonly<Record<string, string>> = {}): Command => ({
  bin: process.execPath,
  args: ["tools/checks/run.ts", id],
  env,
});

export const proveGate = (proof: GateProof): void => {
  const sandbox = createSandbox();
  try {
    const red = proof.violations.map((violation) => {
      writeFiles(sandbox, proof.clean);
      writeFiles(sandbox, violation);
      const result = execute(sandbox, proof.commands);
      restoreOriginals(sandbox, violation);
      return { ...result, marker: proof.marker, found: result.output.includes(proof.marker) };
    });
    writeFiles(sandbox, proof.clean);
    const green = execute(sandbox, proof.commands);
    const record = {
      id: proof.id,
      red: red.map(({ exit, marker, found }) => ({ exit, marker, found })),
      green: { exit: green.exit },
    };
    mkdirSync(join(repoRoot, "reports/gates"), { recursive: true });
    writeFileSync(
      join(repoRoot, "reports/gates", `${proof.id}.json`),
      `${JSON.stringify(record, null, 2)}\n`,
    );
    for (const run of red) {
      expect(run.exit, `${proof.id} red run must fail:\n${run.output}`).not.toBe(0);
      expect(run.found, `${proof.id} red run must report ${proof.marker}:\n${run.output}`).toBe(true);
    }
    expect(green.exit, `${proof.id} green run must pass:\n${green.output}`).toBe(0);
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
};
