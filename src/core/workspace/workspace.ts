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
    .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt));

export const recordView = (views: readonly RecentView[], view: RecentView): RecentView[] => [
  ...views.filter((v) => !(v.userId === view.userId && v.kind === view.kind && v.refId === view.refId)),
  view,
];

const sameRef = (a: OpenTab, b: OpenTab): boolean =>
  a.userId === b.userId && a.kind === b.kind && a.refId === b.refId;

export const openTabsForUser = (tabs: readonly OpenTab[], userId: UserId): OpenTab[] =>
  tabs.filter((tab) => tab.userId === userId).sort((a, b) => a.position - b.position);

export const openTab = (tabs: readonly OpenTab[], tab: OpenTab): OpenTab[] => {
  const others = tabs.filter((t) => !sameRef(t, tab));
  const mine = openTabsForUser(others, tab.userId);
  return [...others, { ...tab, position: mine.length }];
};

export const closeTab = (tabs: readonly OpenTab[], userId: UserId, ref: WorkspaceRef): OpenTab[] => {
  const others = tabs.filter(
    (tab) => !(tab.userId === userId && tab.kind === ref.kind && tab.refId === ref.refId),
  );
  const mine = openTabsForUser(
    others.filter((tab) => tab.userId === userId),
    userId,
  );
  return [
    ...others.filter((tab) => tab.userId !== userId),
    ...mine.map((tab, position) => ({ ...tab, position })),
  ];
};
