export type ControlKind = "task" | "project";

export interface ActiveControlRef {
  readonly kind: ControlKind;
  readonly refId: string;
  readonly tabId: string;
}

const taskPattern = /^\/tasks\/([^/]+)\/control\/?$/;
const projectPattern = /^\/projects\/([^/]+)\/control\/?$/;

export const activeControlFromPath = (pathname: string): ActiveControlRef | null => {
  const task = taskPattern.exec(pathname);
  if (task !== null) {
    const refId = decodeURIComponent(task[1] ?? "");
    return refId === "" ? null : { kind: "task", refId, tabId: `task:${refId}` };
  }
  const project = projectPattern.exec(pathname);
  if (project !== null) {
    const refId = decodeURIComponent(project[1] ?? "");
    return refId === "" ? null : { kind: "project", refId, tabId: `project:${refId}` };
  }
  return null;
};

export const controlTitle = (kind: ControlKind): string => (kind === "task" ? "Edit Task" : "Edit Project");

export const discardHref = (kind: ControlKind): "/tasks" | "/projects" =>
  kind === "task" ? "/tasks" : "/projects";

export const parseTabId = (id: string): { readonly kind: ControlKind; readonly refId: string } | null => {
  const split = id.indexOf(":");
  if (split <= 0) return null;
  const kind = id.slice(0, split);
  if (kind !== "task" && kind !== "project") return null;
  const refId = id.slice(split + 1);
  return refId === "" ? null : { kind, refId };
};

export const editFormId = (kind: ControlKind): string => `edit-${kind}-form`;
