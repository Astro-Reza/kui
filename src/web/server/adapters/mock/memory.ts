import type { Snapshot } from "@kui/core/admin";
import type { Enrollment } from "@kui/core/enrollment";
import type { SignInFailure, User } from "@kui/core/people";
import type { Project } from "@kui/core/projects";
import type { Clock } from "@kui/core/shared";
import type { Task } from "@kui/core/tasks";
import {
  closeTab,
  openTab,
  openTabsForUser,
  recordView,
  type OpenTab,
  type RecentView,
} from "@kui/core/workspace";
import type { Backend } from "../../data/backend";

export interface MemorySeed extends Snapshot {
  readonly recentViews: readonly RecentView[];
  readonly openTabs?: readonly OpenTab[];
}

const upsert = <T extends { readonly id: string }>(items: readonly T[], item: T): T[] =>
  items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item];

export const memoryBackend = (seed: MemorySeed, clock: Clock): Backend => {
  let users: readonly User[] = seed.users;
  let projects: readonly Project[] = seed.projects;
  let tasks: readonly Task[] = seed.tasks;
  let enrollments: readonly Enrollment[] = seed.enrollments;
  let views: readonly RecentView[] = seed.recentViews;
  let openTabs: readonly OpenTab[] = seed.openTabs ?? [];
  let failures: readonly SignInFailure[] = [];
  let counter = 0;
  return {
    clock,
    ids: {
      next: (prefix) => {
        counter += 1;
        return `${prefix}-new-${String(counter)}`;
      },
    },
    snapshot: { load: () => Promise.resolve({ users, projects, tasks, enrollments }) },
    users: {
      all: () => Promise.resolve([...users]),
      byId: (id) => Promise.resolve(users.find((u) => u.id === id) ?? null),
      save: (user) => {
        users = upsert(users, user);
        return Promise.resolve();
      },
    },
    projects: {
      all: () => Promise.resolve([...projects]),
      byId: (id) => Promise.resolve(projects.find((p) => p.id === id) ?? null),
      save: (project) => {
        projects = upsert(projects, project);
        return Promise.resolve();
      },
      remove: (ids) => {
        const gone = new Set<string>(ids);
        const goneTasks = new Set<string>(tasks.filter((t) => gone.has(t.projectId)).map((t) => t.id));
        projects = projects.filter((p) => !gone.has(p.id));
        tasks = tasks.filter((t) => !goneTasks.has(t.id));
        enrollments = enrollments.filter((e) => !goneTasks.has(e.taskId));
        views = views.filter(
          (v) =>
            !((v.kind === "project" && gone.has(v.refId)) || (v.kind === "task" && goneTasks.has(v.refId))),
        );
        openTabs = openTabs.filter(
          (tab) =>
            !(
              (tab.kind === "project" && gone.has(tab.refId)) ||
              (tab.kind === "task" && goneTasks.has(tab.refId))
            ),
        );
        return Promise.resolve();
      },
    },
    tasks: {
      all: () => Promise.resolve([...tasks]),
      byId: (id) => Promise.resolve(tasks.find((t) => t.id === id) ?? null),
      byProject: (id) => Promise.resolve(tasks.filter((t) => t.projectId === id)),
      save: (task) => {
        tasks = upsert(tasks, task);
        return Promise.resolve();
      },
      remove: (ids) => {
        const gone = new Set<string>(ids);
        tasks = tasks.filter((t) => !gone.has(t.id));
        enrollments = enrollments.filter((e) => !gone.has(e.taskId));
        views = views.filter((v) => !(v.kind === "task" && gone.has(v.refId)));
        openTabs = openTabs.filter((tab) => !(tab.kind === "task" && gone.has(tab.refId)));
        return Promise.resolve();
      },
    },
    enrollments: {
      all: () => Promise.resolve([...enrollments]),
      byTask: (id) => Promise.resolve(enrollments.filter((e) => e.taskId === id)),
      byUser: (id) => Promise.resolve(enrollments.filter((e) => e.userId === id)),
      save: (enrollment) => {
        enrollments = upsert(enrollments, enrollment);
        return Promise.resolve();
      },
    },
    recentViews: {
      byUser: (id) => Promise.resolve(views.filter((v) => v.userId === id)),
      save: (view) => {
        views = recordView(views, view);
        return Promise.resolve();
      },
    },
    openTabs: {
      byUser: (id) => Promise.resolve(openTabsForUser(openTabs, id)),
      save: (tab) => {
        openTabs = openTab(openTabs, tab);
        return Promise.resolve();
      },
      remove: (userId, ref) => {
        openTabs = closeTab(openTabs, userId, ref);
        return Promise.resolve();
      },
    },
    signInFailures: {
      byUsername: (username) => Promise.resolve(failures.filter((f) => f.username === username)),
      add: (failure) => {
        failures = [...failures, failure];
        return Promise.resolve();
      },
      clear: (username) => {
        failures = failures.filter((f) => f.username !== username);
        return Promise.resolve();
      },
    },
  };
};
