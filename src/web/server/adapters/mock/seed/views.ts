import { projectId, taskId } from "@kui/core/shared";
import type { RecentView } from "@kui/core/workspace";
import { fixtureAdminId } from "./builders";
import { at } from "./clock";

export const recentViews: RecentView[] = [
  { kind: "project", refId: projectId("p-orientation"), userId: fixtureAdminId, viewedAt: at(-1) },
  { kind: "project", refId: projectId("p-expo"), userId: fixtureAdminId, viewedAt: at(-2) },
  { kind: "project", refId: projectId("p-festival"), userId: fixtureAdminId, viewedAt: at(-4) },
  { kind: "task", refId: taskId("t-buddy"), userId: fixtureAdminId, viewedAt: at(-1) },
  { kind: "task", refId: taskId("t-expo-booth"), userId: fixtureAdminId, viewedAt: at(-3) },
  { kind: "task", refId: taskId("t-festival-poster"), userId: fixtureAdminId, viewedAt: at(-5) },
];
