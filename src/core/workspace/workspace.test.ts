import { expect, test } from "vitest";
import { projectId, taskId, userId, type Instant } from "../shared";
import {
  closeTab,
  openTab,
  openTabsForUser,
  recentFirst,
  recordView,
  type OpenTab,
  type RecentView,
} from "./workspace";

const tab = (
  ref: string,
  at: string,
  kind: "task" | "project" = "project",
  user = "a1",
  position = 0,
): OpenTab =>
  kind === "project"
    ? { kind, refId: projectId(ref), userId: userId(user), openedAt: at as Instant, position }
    : { kind, refId: taskId(ref), userId: userId(user), openedAt: at as Instant, position };

const view = (ref: string, at: string, kind: "task" | "project" = "project", user = "a1"): RecentView =>
  kind === "project"
    ? { kind, refId: projectId(ref), userId: userId(user), viewedAt: at as Instant }
    : { kind, refId: taskId(ref), userId: userId(user), viewedAt: at as Instant };

test("recent views are newest first, per user and kind, one per item", () => {
  let views: RecentView[] = [];
  views = recordView(views, view("p1", "2027-12-01T00:00:00.000Z"));
  views = recordView(views, view("p2", "2027-12-02T00:00:00.000Z"));
  views = recordView(views, view("p3", "2027-12-02T00:00:00.000Z"));
  views = recordView(views, view("p1", "2027-12-03T00:00:00.000Z"));
  views = recordView(views, view("t1", "2027-12-04T00:00:00.000Z", "task"));
  views = recordView(views, view("p9", "2027-12-05T00:00:00.000Z", "project", "a2"));
  expect(recentFirst(views, userId("a1"), "project").map((v) => v.refId)).toEqual(["p1", "p2", "p3"]);
  expect(recentFirst(views, userId("a1"), "task").map((v) => v.refId)).toEqual(["t1"]);
});

test("open tabs are per user, ordered by position, and reopening appends", () => {
  let tabs: OpenTab[] = [];
  tabs = openTab(tabs, tab("p1", "2027-12-01T00:00:00.000Z"));
  tabs = openTab(tabs, tab("p2", "2027-12-02T00:00:00.000Z"));
  tabs = openTab(tabs, tab("t1", "2027-12-03T00:00:00.000Z", "task"));
  expect(openTabsForUser(tabs, userId("a1")).map((t) => t.refId)).toEqual(["p1", "p2", "t1"]);
  tabs = openTab(tabs, tab("p1", "2027-12-04T00:00:00.000Z"));
  expect(openTabsForUser(tabs, userId("a1")).map((t) => t.refId)).toEqual(["p2", "t1", "p1"]);
});

test("closing a tab renumbers the rest for that user", () => {
  let tabs: OpenTab[] = [];
  tabs = openTab(tabs, tab("p1", "2027-12-01T00:00:00.000Z"));
  tabs = openTab(tabs, tab("p2", "2027-12-02T00:00:00.000Z"));
  tabs = openTab(tabs, tab("t1", "2027-12-03T00:00:00.000Z", "task"));
  tabs = closeTab(tabs, userId("a1"), { kind: "project", refId: projectId("p2") });
  expect(openTabsForUser(tabs, userId("a1")).map((t) => [t.refId, t.position])).toEqual([
    ["p1", 0],
    ["t1", 1],
  ]);
});
