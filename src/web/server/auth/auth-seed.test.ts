import { beforeEach, describe, expect, test } from "vitest";
import { authMemoryDb, resetAuthMemory } from "./memory-store";
import { resetAuthState, ensureAuthSeeded } from "./instance";
import { devSeedPassword } from "./dev-credentials";

beforeEach(() => {
  resetAuthMemory();
  resetAuthState();
  process.env["KUI_DEV_SEED_PASSWORD"] = "kui-dev-seed";
});

describe("auth seed", () => {
  test("INV-S3 sign-in accounts are seeded for mock users", async () => {
    const auth = await ensureAuthSeeded();
    const users = authMemoryDb()["user"] ?? [];
    expect(users.length).toBeGreaterThan(20);
    const reza = users.find((row: { username?: string; email?: string }) => row.username === "reza") as
      { email?: string } | undefined;
    expect(reza?.email).toBe("reza@kui.unj.ac.id");
    const signedIn = await (
      auth.api as unknown as { signInUsername: (input: unknown) => Promise<unknown> }
    ).signInUsername({
      body: { username: "reza", password: devSeedPassword() },
    });
    expect(signedIn).toBeDefined();
  });
});
