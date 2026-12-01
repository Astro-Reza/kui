import type { ProjectCard, TaskRow, VolunteerStanding } from "@kui/core/admin";
import { expect, test } from "vitest";
import { toOngoingProjects, toPanelLoad, toTopPerformers, toUpcomingTasks } from "./toView";

const standing = (name: string, points: number): VolunteerStanding =>
  ({
    name,
    points,
  }) as VolunteerStanding;

test("a volunteer with no confirmed points is never shown as top performer", () => {
  const view = toTopPerformers({
    overall: standing("Ayu", 0),
    byDivision: { media_design: standing("Ayu", 0), administration: null },
  });
  expect(view.overall).toBeNull();
  expect(view.divisions.every((row) => row.performer === null)).toBe(true);
});

test("divisions are listed Administration first, as in the design", () => {
  const view = toTopPerformers({
    overall: standing("Ayu", 27),
    byDivision: { media_design: standing("Ayu", 27), administration: standing("Bima", 12) },
  });
  expect(view.divisions.map((row) => row.division)).toEqual(["administration", "media_design"]);
  expect(view.overall).toEqual({ name: "Ayu", points: 27 });
});

test("a project without tasks shows an empty progress bar", () => {
  const [project] = toOngoingProjects([{ id: "p", title: "Expo", progress: null } as unknown as ProjectCard]);
  expect(project?.progress).toBe(0);
});

test("task rows list their enrolled volunteers by name and open their project", () => {
  const [task] = toUpcomingTasks([
    {
      id: "t",
      projectId: "p-expo",
      title: "Ushers",
      dueOn: "2027-12-20",
      volunteers: [{ name: "Citra" }, { name: "Dimas" }],
    } as unknown as TaskRow,
  ]);
  expect(task?.assignees).toEqual(["Citra", "Dimas"]);
  expect(task?.href).toBe("/projects?open=p-expo");
});

test("a failed read becomes the panel's error state", () => {
  expect(toPanelLoad({ ok: false, error: "unavailable" }, () => 1)).toEqual({ status: "error" });
  expect(toPanelLoad({ ok: true, value: 2 }, (n: number) => n * 2)).toEqual({ status: "ready", data: 4 });
});
