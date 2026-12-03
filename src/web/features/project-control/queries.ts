import { isActiveEnrollment } from "@kui/core/enrollment";
import { allowedProjectStatuses, goalPoints, goalStatus } from "@kui/core/projects";
import { projectId } from "@kui/core/shared";
import { adminRead } from "../../server/queries/read";
import type { ProjectControlView, ProjectVolunteer } from "./model";

export type ProjectControlLoad =
  { readonly kind: "missing" } | { readonly kind: "ready"; readonly view: ProjectControlView };

export const loadProjectControl = (id: string) =>
  adminRead(async ({ data, snapshot }): Promise<ProjectControlLoad> => {
    const project = await data.projects.byId(projectId(id));
    if (project === null) return { kind: "missing" };
    const allowed = allowedProjectStatuses(project).filter((to) => to !== project.status);
    const taskIds = new Set(snapshot.tasks.filter((task) => task.projectId === project.id).map((t) => t.id));
    const mine = snapshot.enrollments.filter((e) => taskIds.has(e.taskId) && isActiveEnrollment(e));
    const userIds = [...new Set(mine.map((e) => e.userId))];
    const people = new Map(snapshot.users.map((user) => [user.id, user]));
    const volunteers = userIds.flatMap((userId): ProjectVolunteer[] => {
      const user = people.get(userId);
      if (user?.role !== "volunteer") return [];
      const points = goalPoints({
        projectId: project.id,
        userId,
        tasks: snapshot.tasks,
        enrollments: snapshot.enrollments,
      });
      return [
        {
          id: user.id,
          name: user.name,
          email: user.email,
          division: user.division,
          position: user.position,
          confirmed: points.confirmed,
          tasks: mine.filter((e) => e.userId === userId).length,
          goal: goalStatus({ project, ...points }),
        },
      ];
    });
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
        volunteers: volunteers.toSorted((a, b) => b.confirmed - a.confirmed || a.name.localeCompare(b.name)),
      },
    };
  });
