import { recentTasks, taskBoard, taskList, taskStats } from "@kui/core/admin";
import type { TaskCategory, TaskStatus } from "@kui/core/tasks";
import { adminRead } from "./read";

export const loadTaskBoard = () => adminRead(({ snapshot, today }) => taskBoard(snapshot, today));

export const loadTaskColumn = (status: TaskStatus) =>
  adminRead(({ snapshot, today }) => taskBoard(snapshot, today)[status]);

export const loadTaskStats = (category: TaskCategory) =>
  adminRead(({ snapshot }) => taskStats(snapshot, category));

export const loadTaskList = (category: TaskCategory, query: string) =>
  adminRead(({ snapshot, today }) => taskList(snapshot, category, query, today));

export const loadRecentTasks = (category: TaskCategory) =>
  adminRead(async ({ data, snapshot, viewer, today }) =>
    recentTasks(snapshot, await data.recentViews.byUser(viewer.id), viewer.id, category, today),
  );
