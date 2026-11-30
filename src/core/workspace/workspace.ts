import type { Instant, ProjectId, TaskId, UserId } from "../shared";

export type WorkspaceRef =
  { readonly kind: "task"; readonly refId: TaskId } | { readonly kind: "project"; readonly refId: ProjectId };

export type RecentView = WorkspaceRef & { readonly userId: UserId; readonly viewedAt: Instant };

export type OpenTab = WorkspaceRef & {
  readonly userId: UserId;
  readonly openedAt: Instant;
  readonly position: number;
};

export const recentFirst = (
  views: readonly RecentView[],
  userId: UserId,
  kind: WorkspaceRef["kind"],
): RecentView[] =>
  views
    .filter((v) => v.userId === userId && v.kind === kind)
    .sort((a, b) => (a.viewedAt < b.viewedAt ? 1 : a.viewedAt > b.viewedAt ? -1 : 0));

export const recordView = (views: readonly RecentView[], view: RecentView): RecentView[] => [
  ...views.filter((v) => !(v.userId === view.userId && v.kind === view.kind && v.refId === view.refId)),
  view,
];
