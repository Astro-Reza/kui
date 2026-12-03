"use server";

import {
  createProject as create,
  reactivateProject as reactivate,
  setPointsTarget,
  setProjectStatus as setStatus,
} from "@kui/core/projects";
import { err, projectId } from "@kui/core/shared";
import { adminAction } from "./guard";
import { purgeCancelled } from "./purge";
import { refreshAdmin } from "./refresh";
import { projectInput, projectRef, projectStatusInput, projectTargetInput } from "./schemas";

export const createProject = adminAction(projectInput, async ({ input, data }) => {
  const result = create(projectId(data.ids.next("p")), input, data.clock.now());
  if (result.ok) await data.projects.save(result.value);
  await purgeCancelled(data);
  return refreshAdmin(result);
});

export const setProjectStatus = adminAction(projectStatusInput, async ({ input, data }) => {
  const project = await data.projects.byId(input.id);
  if (project === null) return err("not_found");
  const result = setStatus(project, input.to, data.clock.today(), data.clock.now());
  if (result.ok) await data.projects.save(result.value);
  await purgeCancelled(data);
  return refreshAdmin(result);
});

export const reactivateProject = adminAction(projectRef, async ({ input, data }) => {
  const project = await data.projects.byId(input.id);
  if (project === null) return err("not_found");
  const result = reactivate(project, data.clock.today(), data.clock.now());
  if (result.ok) await data.projects.save(result.value);
  await purgeCancelled(data);
  return refreshAdmin(result);
});

export const setProjectPointsTarget = adminAction(projectTargetInput, async ({ input, data }) => {
  const project = await data.projects.byId(input.id);
  if (project === null) return err("not_found");
  const result = setPointsTarget(project, input.pointsTarget, data.clock.now());
  if (result.ok) await data.projects.save(result.value);
  await purgeCancelled(data);
  return refreshAdmin(result);
});
