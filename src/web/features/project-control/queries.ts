import { allowedProjectStatuses } from "@kui/core/projects";
import { projectId } from "@kui/core/shared";
import { adminRead } from "../../server/queries/read";
import type { ProjectControlView } from "./model";

export type ProjectControlLoad =
  { readonly kind: "missing" } | { readonly kind: "ready"; readonly view: ProjectControlView };

export const loadProjectControl = (id: string) =>
  adminRead(async ({ data }): Promise<ProjectControlLoad> => {
    const project = await data.projects.byId(projectId(id));
    if (project === null) return { kind: "missing" };
    const allowed = allowedProjectStatuses(project).filter((to) => to !== project.status);
    return {
      kind: "ready",
      view: {
        id: project.id,
        title: project.title,
        type: project.type,
        status: project.status,
        pointsTarget: project.pointsTarget,
        startsOn: project.startsOn,
        endsOn: project.endsOn,
        allowedStatuses: allowed,
      },
    };
  });
