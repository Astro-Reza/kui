import { expect, test } from "vitest";
import { activeControlFromPath, controlTitle, discardHref, parseTabId } from "./controlRoute";

test("activeControlFromPath resolves task and project control routes", () => {
  expect(activeControlFromPath("/tasks/t-a/control")).toEqual({
    kind: "task",
    refId: "t-a",
    tabId: "task:t-a",
  });
  expect(activeControlFromPath("/projects/p-x/control/")).toEqual({
    kind: "project",
    refId: "p-x",
    tabId: "project:p-x",
  });
  expect(activeControlFromPath("/tasks")).toBeNull();
});

test("control chrome helpers match edit labels and discard targets", () => {
  expect(controlTitle("task")).toBe("Edit Task");
  expect(controlTitle("project")).toBe("Edit Project");
  expect(discardHref("task")).toBe("/tasks");
  expect(discardHref("project")).toBe("/projects");
});

test("parseTabId mirrors open tab ids", () => {
  expect(parseTabId("task:t-a")).toEqual({ kind: "task", refId: "t-a" });
  expect(parseTabId("project:")).toBeNull();
});
