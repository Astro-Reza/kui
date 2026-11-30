import { projectList, projectStats, recentProjects } from "@kui/core/admin";
import { adminRead } from "./read";

export const loadProjectStats = () => adminRead(({ snapshot }) => projectStats(snapshot));

export const loadProjectList = (query: string) => adminRead(({ snapshot }) => projectList(snapshot, query));

export const loadRecentProjects = () =>
  adminRead(async ({ data, snapshot, viewer }) =>
    recentProjects(snapshot, await data.recentViews.byUser(viewer.id), viewer.id),
  );
