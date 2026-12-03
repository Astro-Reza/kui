import type { MemoryDB } from "better-auth/adapters/memory";

interface AuthStore {
  readonly memory: MemoryDB;
}

const key = "__kui_better_auth_memory_db__";

const emptyStore = (): MemoryDB => ({
  user: [],
  session: [],
  account: [],
  verification: [],
});

export const authMemoryDb = (): MemoryDB => {
  const root = globalThis as typeof globalThis & { [key]?: AuthStore };
  root[key] ??= { memory: emptyStore() };
  return root[key].memory;
};

export const resetAuthMemory = (): void => {
  const root = globalThis as typeof globalThis & { [key]?: AuthStore };
  const store = root[key];
  if (store === undefined) return;
  const memory = store.memory;
  memory["user"] = [];
  memory["session"] = [];
  memory["account"] = [];
  memory["verification"] = [];
};
