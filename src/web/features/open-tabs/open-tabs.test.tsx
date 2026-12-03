import { expect, test } from "vitest";
import { projectId, taskId, userId, type Instant } from "@kui/core/shared";
import type { OpenTab } from "@kui/core/workspace";
import { parseTabId, tabHref, tabId, toTabEntries } from "./model";

const tab = (kind: "task" | "project", ref: string, position: number): OpenTab =>
  kind === "project"
    ? {
        kind,
        refId: projectId(ref),
        userId: userId("admin-reza"),
        openedAt: "2027-12-08T02:00:00.000Z" as Instant,
        position,
      }
    : {
        kind,
        refId: taskId(ref),
        userId: userId("admin-reza"),
        openedAt: "2027-12-08T02:00:00.000Z" as Instant,
        position,
      };

test("tab ids round-trip and hrefs match open routes", () => {
  const project = tab("project", "p-expo", 0);
  const task = tab("task", "t-buddy", 1);
  expect(tabId(project)).toBe("project:p-expo");
  expect(tabHref(project)).toBe("/projects/p-expo/control");
  expect(tabHref(task)).toBe("/tasks/t-buddy/control");
  expect(parseTabId("project:p-expo")).toEqual({ kind: "project", refId: "p-expo" });
});

test("unknown projects or tasks are omitted from the dock", () => {
  const entries = toTabEntries(
    [tab("project", "p-expo", 0), tab("task", "t-gone", 1)],
    [{ id: "p-expo", title: "Expo" }],
    [],
  );
  expect(entries).toEqual([{ id: "project:p-expo", label: "Expo", href: "/projects/p-expo/control" }]);
});
