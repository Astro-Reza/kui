import { env } from "node:process";
import { fixedClock } from "@kui/core/shared";
import { fixtureNow, fixtureSeed } from "../adapters/mock/fixtures";
import { memoryBackend } from "../adapters/mock/memory";
import { resetAuthMemory } from "../auth/memory-store";
import { resetAuthState } from "../auth/instance";
import type { Backend } from "./backend";

export type DataSource = "mock" | "turso";

export const dataSource = (): DataSource => (env["KUI_DATA"] === "turso" ? "turso" : "mock");

let current: Promise<Backend> | null = null;

const create = async (): Promise<Backend> => {
  if (dataSource() === "mock") return memoryBackend(fixtureSeed, fixedClock(fixtureNow));
  const { tursoBackend } = await import("../adapters/turso/backend");
  return tursoBackend();
};

export const backend = (): Promise<Backend> => {
  current ??= create();
  return current;
};

export const resetMockBackend = (): void => {
  if (dataSource() !== "mock") return;
  current = null;
  resetAuthMemory();
  resetAuthState();
};
