import { expect, test } from "vitest";
import { enrollmentId, projectId, taskId, userId } from "./ids";

test("id constructors keep the value", () => {
  expect([userId("u"), projectId("p"), taskId("t"), enrollmentId("e")]).toEqual(["u", "p", "t", "e"]);
});
