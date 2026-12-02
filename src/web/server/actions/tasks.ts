"use server";

import { review, startReview } from "@kui/core/points";
import { err, taskId } from "@kui/core/shared";
import {
  advanceTask as advance,
  createTask as create,
  reactivateTask as reactivate,
  setBacklogReason as setReason,
  setPoints,
} from "@kui/core/tasks";
import { adminAction } from "./guard";
import { purgeCancelledTasks } from "./purge";
import { refreshAdmin } from "./refresh";
import { backlogReasonInput, pointsInput, reviewInput, taskInput, taskRef } from "./schemas";

export const createTask = adminAction(taskInput, async ({ input, data }) => {
  const project = await data.projects.byId(input.projectId);
  if (project === null) return err("not_found");
  const siblings = await data.tasks.all();
  const result = create(taskId(data.ids.next("t")), input, siblings, data.clock.now());
  if (result.ok) await data.tasks.save(result.value);
  await purgeCancelledTasks(data);
  return refreshAdmin(result);
});

export const advanceTask = adminAction(taskRef, async ({ input, data }) => {
  const task = await data.tasks.byId(input.id);
  if (task === null) return err("not_found");
  const result = advance(task, data.clock.today(), data.clock.now());
  if (result.ok) {
    await data.tasks.save(result.value);
    const enrollments = await data.enrollments.byTask(task.id);
    const reviewed = startReview(result.value, enrollments);
    await Promise.all(reviewed.filter((e, i) => e !== enrollments[i]).map((e) => data.enrollments.save(e)));
  }
  await purgeCancelledTasks(data);
  return refreshAdmin(result);
});

export const setBacklogReason = adminAction(backlogReasonInput, async ({ input, data }) => {
  const task = await data.tasks.byId(input.id);
  if (task === null) return err("not_found");
  const result = setReason(task, input.reason, data.clock.today(), data.clock.now());
  if (result.ok) await data.tasks.save(result.value);
  await purgeCancelledTasks(data);
  return refreshAdmin(result);
});

export const reactivateTask = adminAction(taskRef, async ({ input, data }) => {
  const task = await data.tasks.byId(input.id);
  if (task === null) return err("not_found");
  const result = reactivate(task, data.clock.today(), data.clock.now());
  if (result.ok) await data.tasks.save(result.value);
  await purgeCancelledTasks(data);
  return refreshAdmin(result);
});

export const setTaskPoints = adminAction(pointsInput, async ({ input, data }) => {
  const task = await data.tasks.byId(input.id);
  if (task === null) return err("not_found");
  const result = setPoints(task, input.points, data.clock.now());
  if (result.ok) await data.tasks.save(result.value);
  await purgeCancelledTasks(data);
  return refreshAdmin(result);
});

export const reviewEnrollment = adminAction(reviewInput, async ({ input, viewer, data }) => {
  const enrollment = (await data.enrollments.all()).find((e) => e.id === input.id);
  if (enrollment === undefined) return err("not_found");
  const task = await data.tasks.byId(enrollment.taskId);
  if (task === null) return err("not_found");
  const result = review(enrollment, task, viewer, input.decision, data.clock.now());
  if (result.ok) await data.enrollments.save(result.value);
  return refreshAdmin(result);
});
