import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type ModePair = Readonly<Record<string, string>>;

interface TokenFile {
  readonly modes: readonly [string, string];
  readonly color: Readonly<Record<string, ModePair>>;
  readonly scale?: Readonly<Record<string, string>>;
  readonly [group: string]: unknown;
}

export interface GeneratedTokens {
  readonly css: string;
  readonly ts: string;
}

const tokensSource = "design/tokens.json";
export const tokensCssPath = "src/web/design-system/tokens/tokens.css";
export const tokensTsPath = "src/web/design-system/tokens/tokens.ts";

const lengthGroups = new Set(["fontSize", "space", "radius", "borderWidth", "size", "shadow"]);

const kebab = (group: string, name: string): string =>
  `--${group.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}-${name.replace(/\//g, "-")}`;

const isFlatGroup = (value: unknown): value is Readonly<Record<string, string>> =>
  typeof value === "object" && value !== null && Object.values(value).every((v) => typeof v === "string");

const roundPx = (value: number): string => {
  const rounded = Math.round(value * 1000) / 1000;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
};

const scaleLengths = (value: string, scale: number): string =>
  value.replace(/(-?\d+(?:\.\d+)?)px/g, (_, amount: string) => `${roundPx(Number(amount) * scale)}px`);

const canvasScale = (file: TokenFile): number => {
  const raw = file.scale?.["canvas"];
  if (raw === undefined) return 1;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error("[tokens-fresh] scale.canvas must be a positive number");
  }
  return parsed;
};

const generate = (source: string): GeneratedTokens => {
  const file = JSON.parse(source) as TokenFile;
  const [dark, light] = file.modes;
  const scale = canvasScale(file);
  const lines: string[] = [];
  const names: string[] = [];
  for (const [name, pair] of Object.entries(file.color)) {
    const darkValue = pair[dark];
    const lightValue = pair[light];
    if (darkValue === undefined || lightValue === undefined) {
      throw new Error(`[tokens-fresh] color ${name} is missing a ${dark} or ${light} value`);
    }
    const prop = kebab("color", name);
    names.push(prop);
    lines.push(`  ${prop}: light-dark(${lightValue}, ${darkValue});`);
  }
  for (const [group, values] of Object.entries(file)) {
    if (group === "modes" || group === "color") continue;
    if (!isFlatGroup(values)) {
      throw new Error(`[tokens-fresh] group ${group} must map names to strings`);
    }
    for (const [name, value] of Object.entries(values)) {
      const prop = kebab(group, name);
      names.push(prop);
      const emitted = lengthGroups.has(group) ? scaleLengths(value, scale) : value;
      lines.push(`  ${prop}: ${emitted};`);
    }
  }
  const css = `:root {\n  color-scheme: light dark;\n${lines.join("\n")}\n}\n`;
  const ts = `export const tokens = [\n${names.map((n) => `  "${n}",`).join("\n")}\n] as const;\n\nexport type Token = (typeof tokens)[number];\n`;
  return { css, ts };
};

export const generateAt = (root: string): GeneratedTokens =>
  generate(readFileSync(join(root, tokensSource), "utf8"));

export const writeAt = (root: string): void => {
  const out = generateAt(root);
  writeFileSync(join(root, tokensCssPath), out.css);
  writeFileSync(join(root, tokensTsPath), out.ts);
};
