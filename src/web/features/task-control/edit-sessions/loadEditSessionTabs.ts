import type { Route } from "next";
import { projectId, taskId } from "@kui/core/shared";
import type { OpenTab } from "@kui/core/workspace";
import type { OpenTabEntry } from "../../../shell";
import { adminRead } from "../../../server/queries/read";

const tabId = (tab: OpenTab): string => `${tab.kind}:${tab.refId}`;

const tabHref = (tab: OpenTab): Route =>
  tab.kind === "task"
    ? (`/tasks/${encodeURIComponent(tab.refId)}/control` as Route)
    : (`/projects/${encodeURIComponent(tab.refId)}/control` as Route);

interface Titled {
  readonly id: string;
  readonly title: string;
}

const toTabEntries = (
  tabs: readonly OpenTab[],
  projects: readonly Titled[],
  tasks: readonly Titled[],
): readonly OpenTabEntry[] => {
  const projectTitle = new Map(projects.map((project) => [project.id, project.title]));
  const taskTitle = new Map(tasks.map((task) => [task.id, task.title]));
  return tabs.flatMap((tab) => {
    const label =
      tab.kind === "project" ? (projectTitle.get(tab.refId) ?? null) : (taskTitle.get(tab.refId) ?? null);
    return label === null ? [] : [{ id: tabId(tab), label, href: tabHref(tab) }];
  });
};

export const loadEditSessionForControl = (kind: "task" | "project", refId: string) =>
  adminRead(async ({ viewer, data }) => {
    const openedAt = data.clock.now();
    const ref =
      kind === "task"
        ? ({ kind: "task", refId: taskId(refId) } as const)
        : ({ kind: "project", refId: projectId(refId) } as const);
    await data.recentViews.save({ ...ref, userId: viewer.id, viewedAt: openedAt });
    await data.openTabs.save({ ...ref, userId: viewer.id, openedAt, position: 0 });
    const [tabs, projects, tasks] = await Promise.all([
      data.openTabs.byUser(viewer.id),
      data.projects.all(),
      data.tasks.all(),
    ]);
    return toTabEntries(tabs, projects, tasks);
  });
