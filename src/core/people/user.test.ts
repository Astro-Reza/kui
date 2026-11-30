import fc from "fast-check";
import { describe, expect, test } from "vitest";
import { ranks } from "../points/totals";
import { userId, type Instant } from "../shared";
import { activeVolunteers, archive, canSignIn, divisions, isActive, type User } from "./user";

const archivedAt = "2027-12-01T00:00:00.000Z" as Instant;

const userArb = fc
  .record({
    n: fc.integer({ min: 0, max: 50 }),
    role: fc.constantFrom("volunteer" as const, "admin" as const),
    division: fc.constantFrom(...divisions),
    archived: fc.boolean(),
  })
  .map(({ n, role, division, archived }): User => ({
    id: userId(`u${String(n)}`),
    username: `user${String(n)}`,
    name: `User ${String(n)}`,
    email: `u${String(n)}@unj.ac.id`,
    nim: null,
    position: "member",
    role,
    division,
    archivedAt: archived ? archivedAt : null,
  }));
const usersArb = fc.uniqueArray(userArb, { selector: (u) => u.id, maxLength: 20 });

describe("archiving", () => {
  test("INV-S3 archived users cannot sign in and are left out of rankings and lists", () => {
    fc.assert(
      fc.property(usersArb, (users) => {
        const listed = activeVolunteers(users);
        const ranked = ranks(users, new Map());
        for (const user of users) {
          expect(canSignIn(user)).toBe(user.archivedAt === null);
          if (user.archivedAt !== null) {
            expect(listed).not.toContain(user);
            expect(ranked.has(user.id)).toBe(false);
          }
        }
      }),
    );
  });

  test("INV-S3 archiving keeps the record and its first archive time", () => {
    fc.assert(
      fc.property(userArb, (user) => {
        const once = archive(user, "2027-12-08T00:00:00.000Z" as Instant);
        expect({ ...once, archivedAt: user.archivedAt }).toEqual(user);
        expect(isActive(once)).toBe(false);
        expect(archive(once, "2028-01-01T00:00:00.000Z" as Instant)).toBe(once);
      }),
    );
  });
});
