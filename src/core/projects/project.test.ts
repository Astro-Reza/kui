import fc from "fast-check";
import { describe, expect, test } from "vitest";
import { projectId, type Instant, type LocalDate } from "../shared";
import {
  allowedProjectStatuses,
  createProject,
  projectStatuses,
  setPointsTarget,
  setProjectStatus,
  takesEnrollments,
  type Project,
  type ProjectInput,
  type ProjectStatus,
} from "./project";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;
const input: ProjectInput = {
  title: " Summer Camp ",
  type: "camp",
  startsOn: "2027-12-01" as LocalDate,
  endsOn: "2027-12-20" as LocalDate,
  pointsTarget: 40,
};
const created = createProject(projectId("p1"), input, now);
if (!created.ok) throw new Error("setup");
const planned: Project = created.value;

const forward: Record<ProjectStatus, ProjectStatus | null> = {
  planned: "in_progress",
  in_progress: "finished",
  on_hold: null,
  cancelled: null,
  finished: null,
};

describe("project status", () => {
  test("INV-T6 status moves planned, in_progress, finished; on_hold returns to where it left; cancelled leaves only through reactivation, finished is terminal", () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...projectStatuses), { maxLength: 30 }), (steps) => {
        let project = planned;
        for (const to of steps) {
          const before = project;
          const result = setProjectStatus(project, to, today, now);
          if (before.status === "finished" || before.status === "cancelled") {
            expect(result).toEqual({ ok: false, error: "illegal_transition" });
          } else if (to === "cancelled") {
            expect(result.ok && result.value.cancelledAt).toBe(today);
          } else if (before.status === "on_hold") {
            expect(result.ok).toBe(to === before.heldFrom);
          } else if (to === "on_hold") {
            expect(result.ok && result.value.heldFrom).toBe(before.status);
          } else {
            expect(result.ok).toBe(forward[before.status] === to);
          }
          expect(allowedProjectStatuses(before).includes(to)).toBe(result.ok);
          if (result.ok) {
            project = result.value;
            expect(project.heldFrom === null).toBe(project.status !== "on_hold");
            expect(project.cancelledAt === null).toBe(project.status !== "cancelled");
          }
        }
      }),
    );
  });

  test("INV-T6 only planned and in_progress projects take enrollments", () => {
    const states: Project[] = [
      planned,
      { ...planned, status: "in_progress", heldFrom: null, cancelledAt: null },
      { ...planned, status: "on_hold", heldFrom: "planned", cancelledAt: null },
      { ...planned, status: "cancelled", heldFrom: null, cancelledAt: today },
      { ...planned, status: "finished", heldFrom: null, cancelledAt: null },
    ];
    expect(states.map(takesEnrollments)).toEqual([true, true, false, false, false]);
  });
});

describe("set points target", () => {
  test("points target is a non-negative integer and changes on an active project", () => {
    expect(setPointsTarget(planned, 25, now)).toMatchObject({ ok: true, value: { pointsTarget: 25 } });
    expect(setPointsTarget(planned, -1, now)).toEqual({ ok: false, error: "invalid_target" });
    expect(setPointsTarget(planned, 1.5, now)).toEqual({ ok: false, error: "invalid_target" });
    const cancelled = {
      ...planned,
      status: "cancelled" as const,
      heldFrom: null,
      cancelledAt: today,
    };
    expect(setPointsTarget(cancelled, 10, now)).toEqual({ ok: false, error: "cancelled" });
  });
});

describe("create project", () => {
  test("trims the title and starts planned", () => {
    expect(planned).toMatchObject({
      title: "Summer Camp",
      status: "planned",
      heldFrom: null,
      createdAt: now,
    });
  });

  test("rejects invalid input", () => {
    const cases: [Partial<ProjectInput>, string][] = [
      [{ title: "" }, "invalid_title"],
      [{ type: "party" as never }, "invalid_type"],
      [{ endsOn: "2027-11-30" as LocalDate }, "invalid_dates"],
      [{ pointsTarget: -1 }, "invalid_target"],
      [{ pointsTarget: 1.5 }, "invalid_target"],
    ];
    for (const [change, error] of cases) {
      expect(createProject(projectId("p"), { ...input, ...change }, now)).toEqual({ ok: false, error });
    }
  });
});
