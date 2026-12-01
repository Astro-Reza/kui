"use server";

import { z } from "zod";
import { adminAction } from "../../server/actions/guard";
import {
  loadLatestProjects,
  loadOngoingProjects,
  loadTopPerformers,
  loadUpcomingTasks,
} from "../../server/queries/home";

const noInput = z.object({});

export const reloadTopPerformers = adminAction(noInput, () => loadTopPerformers());

export const reloadOngoingProjects = adminAction(noInput, () => loadOngoingProjects());

export const reloadLatestProjects = adminAction(noInput, () => loadLatestProjects());

export const reloadGeneralTasks = adminAction(noInput, () => loadUpcomingTasks("general"));

export const reloadMediaDesignTasks = adminAction(noInput, () => loadUpcomingTasks("media_design"));

export const reloadAdministrationTasks = adminAction(noInput, () => loadUpcomingTasks("administration"));
