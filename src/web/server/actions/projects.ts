"use server";

import { createProject as create, setProjectStatus as setStatus } from "@kui/core/projects";
import { err, projectId } from "@kui/core/shared";
import { adminAction } from "./guard";
import { refreshAdmin } from "./refresh";
import { projectInput, projectStatusInput } from "./schemas";

export const createProject = adminAction(projectInput, async ({ input, data }) => {
  const result = create(projectId(data.ids.next("p")), input, data.clock.now());
  if (result.ok) await data.projects.save(result.value);
  return refreshAdmin(result);
});

export const setProjectStatus = adminAction(projectStatusInput, async ({ input, data }) => {
  const project = await data.projects.byId(input.id);
  if (project === null) return err("not_found");
  const result = setStatus(project, input.to, data.clock.now());
  if (result.ok) await data.projects.save(result.value);
  return refreshAdmin(result);
});
