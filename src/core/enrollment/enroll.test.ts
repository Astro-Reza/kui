import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { User } from "../people/user";
import type { Project } from "../projects/project";
import { enrollmentId, projectId, taskId, userId, type Instant, type LocalDate } from "../shared";
import { advanceTask, type Task } from "../tasks/task";
import { enroll, isEnrollable, spotsLeft, withdraw } from "./enroll";
import { activeCount, isActiveEnrollment, type Enrollment } from "./enrollment";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;

const person = (id: string, role: User["role"], division: User["division"]): User =>
  ({
    id: userId(id),
    role,
    division,
    username: id,
    name: id,
    email: `${id}@unj.ac.id`,
    nim: null,
    position: "member",
    archivedAt: null,
  }) as User;

const first = person("v1", "volunteer", "media_design");
const users: User[] = [
  first,
  person("v2", "volunteer", "administration"),
  person("v3", "volunteer", "media_design"),
  person("a1", "admin", null),
];

const projectOf = (status: Project["status"]): Project =>
  ({
    id: projectId("p1"),
    title: "Camp",
    type: "camp",
    startsOn: today,
    endsOn: today,
    pointsTarget: 10,
    createdAt: now,
    updatedAt: now,
    status,
    heldFrom: status === "on_hold" ? "planned" : null,
  }) as Project;

const taskOf = (
  category: Task["category"],
  spots: number,
  state: Pick<Task, "status" | "backlogReason">,
): Task =>
  ({
    id: taskId("t1"),
    projectId: projectId("p1"),
    title: "Task",
    category,
    dueOn: today,
    points: 5,
    spots,
    position: 0,
    createdAt: now,
    updatedAt: now,
    completedOn: state.status === "finished" ? today : null,
    ...state,
  }) as Task;

const stateArb = fc.constantFrom<Pick<Task, "status" | "backlogReason">>(
  { status: "backlog", backlogReason: "none" },
  { status: "backlog", backlogReason: "on_hold" },
  { status: "backlog", backlogReason: "cancelled" },
  { status: "preparation", backlogReason: "none" },
  { status: "in_progress", backlogReason: "none" },
  { status: "finished", backlogReason: "none" },
);
const projectArb = fc.constantFrom<Project["status"]>(
  "planned",
  "in_progress",
  "on_hold",
  "cancelled",
  "finished",
);
const categoryArb = fc.constantFrom<Task["category"]>("general", "media_design", "administration");

type Op = { kind: "enroll"; user: number } | { kind: "withdraw"; user: number } | { kind: "advance" };
const opArb: fc.Arbitrary<Op> = fc.oneof(
  fc.nat({ max: 3 }).map((user) => ({ kind: "enroll" as const, user })),
  fc.nat({ max: 3 }).map((user) => ({ kind: "withdraw" as const, user })),
  fc.constant({ kind: "advance" as const }),
);

const actor = (i: number): User => users[i] ?? first;

const simulate = (
  task0: Task,
  project: Project,
  ops: readonly Op[],
  onEnroll: (
    task: Task,
    existing: readonly Enrollment[],
    who: User,
    ok: boolean,
    error: string | null,
  ) => void,
): Enrollment[] => {
  let task = task0;
  let enrollments: Enrollment[] = [];
  ops.forEach((op, i) => {
    if (op.kind === "advance") {
      const next = advanceTask(task, today, now);
      if (next.ok) task = next.value;
      return;
    }
    const who = actor(op.user);
    if (op.kind === "enroll") {
      const result = enroll({
        id: enrollmentId(`e${String(i)}`),
        task,
        project,
        existing: enrollments,
        actor: who,
        now,
      });
      onEnroll(task, enrollments, who, result.ok, result.ok ? null : result.error);
      if (result.ok) enrollments = [...enrollments, result.value];
      return;
    }
    const mine = enrollments.find((e) => e.userId === who.id && e.state === "enrolled");
    if (mine === undefined) return;
    const result = withdraw({ enrollment: mine, task, actor: who, now });
    expect(result.ok).toBe(task.status === "backlog" || task.status === "preparation");
    if (result.ok) enrollments = enrollments.map((e) => (e.id === mine.id ? result.value : e));
  });
  return enrollments;
};

const world = fc.record({
  category: categoryArb,
  spots: fc.integer({ min: 1, max: 3 }),
  state: stateArb,
  project: projectArb,
  ops: fc.array(opArb, { maxLength: 25 }),
});

describe("enrollment", () => {
  test("INV-E1 active enrollments never exceed spots", () => {
    fc.assert(
      fc.property(world, (w) => {
        const enrollments = simulate(
          taskOf(w.category, w.spots, w.state),
          projectOf(w.project),
          w.ops,
          () => undefined,
        );
        expect(activeCount(enrollments, taskId("t1"))).toBeLessThanOrEqual(w.spots);
      }),
    );
  });

  test("INV-E2 a volunteer has at most one non-withdrawn enrollment per task", () => {
    fc.assert(
      fc.property(world, (w) => {
        const enrollments = simulate(
          taskOf(w.category, w.spots, w.state),
          projectOf(w.project),
          w.ops,
          () => undefined,
        );
        for (const user of users) {
          expect(
            enrollments.filter((e) => e.userId === user.id && e.state !== "withdrawn").length,
          ).toBeLessThanOrEqual(1);
        }
      }),
    );
  });

  test("INV-E3 enroll succeeds only for an enrollable task in a planned or in-progress project", () => {
    fc.assert(
      fc.property(world, (w) => {
        const project = projectOf(w.project);
        simulate(taskOf(w.category, w.spots, w.state), project, w.ops, (task, existing, _who, ok) => {
          if (ok) expect(isEnrollable(task, project, existing)).toBe(true);
        });
      }),
    );
  });

  test("INV-E4 withdraw succeeds only while the task is backlog or preparation", () => {
    fc.assert(
      fc.property(world, (w) => {
        simulate(taskOf(w.category, w.spots, w.state), projectOf(w.project), w.ops, () => undefined);
      }),
    );
  });

  test("INV-E5 only volunteers enroll, and only for themselves", () => {
    fc.assert(
      fc.property(world, (w) => {
        simulate(
          taskOf(w.category, w.spots, w.state),
          projectOf(w.project),
          w.ops,
          (_t, _e, who, ok, error) => {
            if (who.role !== "volunteer") expect(error).toBe("not_volunteer");
            if (ok) expect(who.role).toBe("volunteer");
          },
        );
      }),
    );
    const enrolled = enroll({
      id: enrollmentId("e"),
      task: taskOf("general", 2, { status: "backlog", backlogReason: "none" }),
      project: projectOf("planned"),
      existing: [],
      actor: actor(0),
      now,
    });
    if (!enrolled.ok) throw new Error("setup");
    expect(enrolled.value.userId).toBe(actor(0).id);
    expect(
      withdraw({
        enrollment: enrolled.value,
        task: taskOf("general", 2, { status: "backlog", backlogReason: "none" }),
        actor: actor(2),
        now,
      }),
    ).toEqual({ ok: false, error: "not_owner" });
    expect(
      enroll({
        id: enrollmentId("e"),
        task: taskOf("general", 2, { status: "backlog", backlogReason: "none" }),
        project: projectOf("planned"),
        existing: [],
        actor: { ...actor(0), archivedAt: now },
        now,
      }),
    ).toEqual({ ok: false, error: "not_volunteer" });
  });

  test("INV-E6 division tasks only for that division; general tasks for everyone", () => {
    fc.assert(
      fc.property(world, (w) => {
        simulate(
          taskOf(w.category, w.spots, w.state),
          projectOf(w.project),
          w.ops,
          (task, _e, who, ok, error) => {
            const allowed = task.category === "general" || task.category === who.division;
            if (who.role === "volunteer" && !allowed) expect(error).toBe("wrong_division");
            if (ok) expect(allowed).toBe(true);
          },
        );
      }),
    );
  });

  test("withdrawn volunteers may enroll again; a withdrawn enrollment cannot be withdrawn twice", () => {
    const task = taskOf("general", 1, { status: "backlog", backlogReason: "none" });
    const project = projectOf("planned");
    const first = enroll({ id: enrollmentId("e1"), task, project, existing: [], actor: actor(0), now });
    if (!first.ok) throw new Error("setup");
    expect(
      enroll({ id: enrollmentId("e2"), task, project, existing: [first.value], actor: actor(2), now }),
    ).toEqual({
      ok: false,
      error: "full",
    });
    expect(
      enroll({ id: enrollmentId("e2"), task, project, existing: [first.value], actor: actor(0), now }),
    ).toEqual({
      ok: false,
      error: "already_enrolled",
    });
    const gone = withdraw({ enrollment: first.value, task, actor: actor(0), now });
    if (!gone.ok) throw new Error("setup");
    expect(isActiveEnrollment(gone.value)).toBe(false);
    expect(spotsLeft(task, [gone.value])).toBe(1);
    expect(withdraw({ enrollment: gone.value, task, actor: actor(0), now })).toEqual({
      ok: false,
      error: "not_enrolled",
    });
    expect(
      enroll({ id: enrollmentId("e3"), task, project, existing: [gone.value], actor: actor(0), now }).ok,
    ).toBe(true);
    expect(isEnrollable(task, project, [])).toBe(true);
    expect(isEnrollable(task, project, [first.value])).toBe(false);
    expect(isEnrollable(task, projectOf("on_hold"), [])).toBe(false);
    const started = taskOf("general", 1, { status: "in_progress", backlogReason: "none" });
    expect(isEnrollable(started, project, [])).toBe(false);
    expect(withdraw({ enrollment: first.value, task: started, actor: actor(0), now })).toEqual({
      ok: false,
      error: "too_late",
    });
  });
});
