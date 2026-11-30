import { describe, expect, test } from "vitest";
import { userId } from "../shared";
import type { Volunteer } from "./user";
import { createVolunteer, editVolunteer, normalizeUsername, type VolunteerInput } from "./volunteer-input";

const input: VolunteerInput = {
  username: " Rani.P ",
  name: " Rani Putri ",
  email: "rani@unj.ac.id",
  nim: "1512620001",
  division: "media_design",
  position: "member",
};

describe("volunteer input", () => {
  test("creates a trimmed volunteer with a normalized username", () => {
    const result = createVolunteer(userId("u1"), input, []);
    expect(result).toEqual({
      ok: true,
      value: {
        id: "u1",
        role: "volunteer",
        username: "rani.p",
        name: "Rani Putri",
        email: "rani@unj.ac.id",
        nim: "1512620001",
        division: "media_design",
        position: "member",
        archivedAt: null,
      },
    });
    expect(normalizeUsername(" AB ")).toBe("ab");
  });

  test("rejects each invalid field", () => {
    const cases: [Partial<VolunteerInput>, string][] = [
      [{ name: " " }, "invalid_name"],
      [{ username: "a" }, "invalid_username"],
      [{ email: "nope" }, "invalid_email"],
      [{ division: "hospitality" as never }, "invalid_division"],
      [{ position: "captain" as never }, "invalid_position"],
    ];
    for (const [change, error] of cases) {
      expect(createVolunteer(userId("u1"), { ...input, ...change }, [])).toEqual({ ok: false, error });
    }
  });

  test("usernames are unique except for the volunteer being edited", () => {
    const created = createVolunteer(userId("u1"), input, []);
    if (!created.ok) throw new Error("setup");
    const existing: Volunteer[] = [created.value];
    expect(createVolunteer(userId("u2"), input, existing)).toEqual({ ok: false, error: "username_taken" });
    const edited = editVolunteer(created.value, { ...input, name: "Rani P" }, existing);
    expect(edited.ok && edited.value.name).toBe("Rani P");
    expect(editVolunteer(created.value, { ...input, email: "x" }, existing)).toEqual({
      ok: false,
      error: "invalid_email",
    });
  });
});
