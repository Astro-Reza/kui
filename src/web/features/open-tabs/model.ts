import type { Route } from "next";
import type { OpenTab } from "@kui/core/workspace";
import type { OpenTabEntry } from "../../shell";

export const tabId = (tab: OpenTab): string => `${tab.kind}:${tab.refId}`;

export const tabHref = (tab: OpenTab): Route =>
  tab.kind === "task"
    ? (`/tasks/${encodeURIComponent(tab.refId)}/control` as Route)
    : (`/projects/${encodeURIComponent(tab.refId)}/control` as Route);

export const parseTabId = (
  id: string,
): { readonly kind: "task" | "project"; readonly refId: string } | null => {
  const split = id.indexOf(":");
  if (split <= 0) return null;
  const kind = id.slice(0, split);
  if (kind !== "task" && kind !== "project") return null;
  const refId = id.slice(split + 1);
  return refId === "" ? null : { kind, refId };
};

interface Titled {
  readonly id: string;
  readonly title: string;
}

export const toTabEntries = (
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
