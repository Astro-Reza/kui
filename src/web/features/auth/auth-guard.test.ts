import { describe, expect, test } from "vitest";
import { volunteerAction } from "../../server/actions/guard";
import { volunteerRead } from "../../server/queries/read";
import { requireViewer, requireVolunteer } from "./queries";

describe("auth guard exports", () => {
  test("volunteer guards are ready for Phase 5", () => {
    expect(volunteerAction).toBeTypeOf("function");
    expect(volunteerRead).toBeTypeOf("function");
    expect(requireViewer).toBeTypeOf("function");
    expect(requireVolunteer).toBeTypeOf("function");
  });
});
