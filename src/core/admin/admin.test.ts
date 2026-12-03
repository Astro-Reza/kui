import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Enrollment } from "../enrollment/enrollment";
import { divisions, type User } from "../people/user";
import type { Project } from "../projects/project";
import {
  addDays,
  enrollmentId,
  periodLength,
  projectId,
  taskId,
  userId,
  type Instant,
  type LocalDate,
} from "../shared";
import { taskStatuses, type Task } from "../tasks/task";
import type { RecentView } from "../workspace/workspace";
import {
  activeProjects,
  analyticsKpis,
  analyticsPeriod,
  divisionShares,
  latestProjects,
  ongoingProjects,
  projectList,
  projectStats,
  recentProjects,
  recentTasks,
  taskBoard,
  taskList,
  tasksByStatus,
  taskStats,
  topPerformers,
  topVolunteers,
  upcomingTasks,
  volunteerTable,
  weeklyPoints,
  type Snapshot,
} from "./index";

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;
const at = (d: number): Instant => new Date(Date.parse(now) + d * 86_400_000).toISOString() as Instant;

const person = (id: string, name: string, patch: Partial<User> = {}): User =>
  ({
    id: userId(id),
    role: "volunteer",
    division: "media_design",
    username: id,
    name,
    email: `${id}@unj.ac.id`,
    nim: null,
    position: "member",
    archivedAt: null,
    ...patch,
  }) as User;

const project = (id: string, status: Project["status"], created: number, title = id): Project =>
  ({
    id: projectId(id),
    title,
    type: "event",
    startsOn: addDays(today, -10),
    endsOn: addDays(today, created + 30),
    pointsTarget: 20,
    createdAt: at(created),
    updatedAt: at(created),
    status,
    heldFrom: status === "on_hold" ? "in_progress" : null,
  }) as Project;

const task = (id: string, p: string, patch: object): Task => ({
  id: taskId(id),
  projectId: projectId(p),
  title: id,
  category: "general",
  dueOn: addDays(today, 3),
  points: 10,
  spots: 2,
  position: 0,
  createdAt: now,
  updatedAt: now,
  status: "backlog",
  backlogReason: "none",
  completedOn: null,
  cancelledAt: null,
  ...patch,
});

const enrollment = (id: string, t: string, u: string, patch: Partial<Enrollment> = {}): Enrollment => ({
  id: enrollmentId(id),
  taskId: taskId(t),
  userId: userId(u),
  state: "enrolled",
  enrolledAt: at(-2),
  withdrawnAt: null,
  reviewedAt: null,
  reviewedBy: null,
  confirmedPoints: null,
  ...patch,
});

const snapshot: Snapshot = {
  users: [
    person("u1", "Ayu"),
    person("u2", "Bima", { division: "administration", position: "ketua_administration" }),
    person("u3", "Citra"),
    person("u4", "Dewi", { archivedAt: at(-1) }),
    person("a1", "Admin", { role: "admin", division: null, position: "staff" }),
  ],
  projects: [
    project("p1", "in_progress", -20, "Orientation Camp"),
    project("p2", "planned", -5, "Expo"),
    project("p3", "cancelled", -1, "Old Fair"),
  ],
  tasks: [
    task("t1", "p1", { status: "finished", completedOn: addDays(today, -2), dueOn: addDays(today, -1) }),
    task("t2", "p1", {
      status: "preparation",
      category: "media_design",
      position: 1,
      dueOn: addDays(today, 1),
    }),
    task("t3", "p1", { backlogReason: "cancelled", cancelledAt: today, category: "administration" }),
    task("t4", "p2", { category: "administration", position: 2 }),
    task("t5", "p2", { backlogReason: "on_hold" }),
    task("t6", "p1", { status: "in_progress", position: 3 }),
  ],
  enrollments: [
    enrollment("e1", "t1", "u1", {
      state: "confirmed",
      reviewedAt: at(-1),
      reviewedBy: userId("a1"),
      confirmedPoints: 10,
    }),
    enrollment("e2", "t1", "u2", {
      state: "confirmed",
      reviewedAt: at(-1),
      reviewedBy: userId("a1"),
      confirmedPoints: 10,
    }),
    enrollment("e3", "t2", "u3"),
    enrollment("e4", "t2", "u1", { state: "withdrawn", withdrawnAt: at(0) }),
    enrollment("e5", "t1", "u4", { state: "confirmed", reviewedAt: at(-1), confirmedPoints: 10 }),
    enrollment("e6", "t6", "u2"),
  ],
};

const views: RecentView[] = [
  { kind: "project", refId: projectId("p2"), userId: userId("a1"), viewedAt: at(-1) },
  { kind: "project", refId: projectId("gone"), userId: userId("a1"), viewedAt: at(-2) },
  { kind: "project", refId: projectId("p1"), userId: userId("a1"), viewedAt: at(-3) },
  { kind: "task", refId: taskId("t2"), userId: userId("a1"), viewedAt: at(-1) },
  { kind: "task", refId: taskId("t1"), userId: userId("a1"), viewedAt: at(-2) },
];

describe("admin home", () => {
  test("top performers by confirmed points in the membership year", () => {
    const top = topPerformers(snapshot, today);
    expect(top.overall?.name).toBe("Ayu");
    expect(top.overall?.rank).toBe(1);
    expect(top.byDivision.administration).toMatchObject({
      name: "Bima",
      rank: 1,
      divisionRank: 1,
      tasksDone: 1,
      activeTasks: 1,
    });
    expect(top.byDivision.media_design?.name).toBe("Ayu");
    expect(topPerformers({ ...snapshot, users: [] }, today)).toEqual({
      overall: null,
      byDivision: { media_design: null, administration: null },
    });
  });

  test("ongoing and latest projects", () => {
    expect(ongoingProjects(snapshot).map((p) => p.id)).toEqual(["p1"]);
    const [p1] = ongoingProjects(snapshot);
    expect(p1).toMatchObject({ tasksTotal: 3, tasksFinished: 1, contributors: 4 });
    expect(p1?.progress).toBeCloseTo(1 / 3);
    expect(latestProjects(snapshot).map((p) => p.id)).toEqual(["p3", "p2", "p1"]);
    expect(latestProjects(snapshot).find((p) => p.id === projectId("p3"))?.progress).toBeNull();
    const two = {
      ...snapshot,
      projects: [
        project("x", "in_progress", 0),
        project("y", "in_progress", -9),
        project("z", "in_progress", 0),
      ],
    };
    expect(ongoingProjects(two).map((p) => p.id)).toEqual(["y", "x", "z"]);
  });

  test("upcoming tasks per category, soonest first, with enrolled names", () => {
    expect(upcomingTasks(snapshot, "general", today).map((t) => t.id)).toEqual([]);
    const media = upcomingTasks(snapshot, "media_design", today);
    expect(media).toHaveLength(1);
    expect(media[0]).toMatchObject({ id: "t2", projectTitle: "Orientation Camp", daysLeft: 1, spotsLeft: 1 });
    expect(media[0]?.volunteers).toEqual([{ userId: "u3", name: "Citra" }]);
    expect(upcomingTasks(snapshot, "administration", today).map((t) => t.id)).toEqual(["t4"]);
  });
});

describe("edge rows", () => {
  test("ties, unknown volunteers and same-day upcoming tasks", () => {
    const tied = { ...snapshot, projects: [project("x", "planned", 0), project("y", "planned", 0)] };
    expect(latestProjects(tied).map((p) => p.id)).toEqual(["x", "y"]);
    const extra = {
      ...snapshot,
      tasks: [
        ...snapshot.tasks,
        task("t7", "p2", { category: "administration", position: 1 }),
        task("t8", "p2", { category: "administration", dueOn: today }),
      ],
      enrollments: [...snapshot.enrollments, enrollment("e9", "t4", "ghost")],
    };
    const admin = upcomingTasks(extra, "administration", today);
    expect(admin.map((t) => t.id)).toEqual(["t8", "t7", "t4"]);
    expect(admin[2]?.volunteers).toEqual([{ userId: "ghost", name: "" }]);
  });
});

describe("projects page", () => {
  test("stats, search and recently opened", () => {
    expect(projectStats(snapshot)).toEqual({
      total: 3,
      planned: 1,
      in_progress: 1,
      on_hold: 0,
      cancelled: 1,
      finished: 0,
    });
    expect(projectList(snapshot, " camp ").map((p) => p.id)).toEqual(["p1"]);
    expect(projectList(snapshot, "").map((p) => p.id)).toEqual(["p3", "p2", "p1"]);
    expect(recentProjects(snapshot, views, userId("a1")).map((p) => p.id)).toEqual(["p2", "p1"]);
  });
});

describe("tasks page", () => {
  test("board columns by position, stats, list and recent", () => {
    const board = taskBoard(snapshot, today);
    expect(board.backlog.map((t) => t.id)).toEqual(
      ["t3", "t5", "t4"].sort((a, b) => (a === "t4" ? 1 : b === "t4" ? -1 : 0)),
    );
    expect(board.preparation.map((t) => t.id)).toEqual(["t2"]);
    expect(board.in_progress.map((t) => t.id)).toEqual(["t6"]);
    expect(board.finished[0]).toMatchObject({ id: "t1", confirmed: 3, inReview: 0, enrolled: 0 });
    expect(taskStats(snapshot, "general")).toEqual({
      total: 3,
      backlog: 1,
      on_hold: 1,
      cancelled: 0,
      preparation: 0,
      in_progress: 1,
      finished: 1,
    });
    expect(taskList(snapshot, "general", "", today).map((t) => t.id)).toEqual(["t1", "t5", "t6"]);
    expect(taskList(snapshot, "general", "T6", today).map((t) => t.id)).toEqual(["t6"]);
    expect(recentTasks(snapshot, views, userId("a1"), "media_design", today).map((t) => t.id)).toEqual([
      "t2",
    ]);
    const orphan = { ...snapshot, projects: [] };
    expect(taskBoard(orphan, today).preparation[0]?.projectTitle).toBe("");
  });
});

describe("volunteers page", () => {
  test("filters by name or email, division and position", () => {
    const now = "2027-12-08T02:00:00.000Z" as Instant;
    const all = volunteerTable(snapshot, { query: "", division: "all", positions: [] }, today, now);
    expect(all.today).toBe(today);
    expect(all.topPoints).toBe(10);
    expect(all.rows.map((r) => r.name)).toEqual(["Ayu", "Bima", "Citra"]);
    expect(all.rows.find((r) => r.name === "Citra")).toMatchObject({
      points: 0,
      rank: 3,
      activeTasks: 1,
      lastActiveOn: "2027-12-06",
    });
    expect(all.rows.find((r) => r.name === "Ayu")?.lastActiveOn).toBe("2027-12-08");
    expect(
      volunteerTable(snapshot, { query: "U2@", division: "all", positions: [] }, today, now).rows.map(
        (r) => r.name,
      ),
    ).toEqual(["Bima"]);
    expect(
      volunteerTable(snapshot, { query: "", division: "media_design", positions: [] }, today, now).rows,
    ).toHaveLength(2);
    expect(
      volunteerTable(
        snapshot,
        { query: "", division: "all", positions: ["ketua_administration"] },
        today,
        now,
      ).rows,
    ).toHaveLength(1);
    const idle = volunteerTable(
      { ...snapshot, enrollments: [] },
      { query: "", division: "all", positions: [] },
      today,
      now,
    );
    expect(idle.rows[0]?.lastActiveOn).toBeNull();
    expect(
      volunteerTable({ ...snapshot, users: [] }, { query: "", division: "all", positions: [] }, today, now)
        .topPoints,
    ).toBe(0);
  });
});

describe("analytics page", () => {
  test("kpis, weekly points, shares, statuses and active projects", () => {
    const period = analyticsPeriod("4w", today);
    expect(periodLength(period)).toBe(28);
    const kpis = analyticsKpis(snapshot, period);
    expect(kpis.tasksCompleted).toEqual({ current: 1, previous: 0 });
    expect(kpis.completedOnTime).toEqual({ current: 1, previous: null });
    expect(kpis.activeVolunteers.current).toBe(3);
    const weekly = weeklyPoints(snapshot, period);
    expect(weekly.weeks).toHaveLength(4);
    expect(weekly.weeks[3]).toMatchObject({ weekOf: "2027-12-02", previous: 0 });
    expect(topVolunteers(snapshot, period).map((s) => s.name)).toEqual(["Ayu", "Bima", "Citra"]);
    expect(divisionShares(snapshot, period)).toEqual([
      { division: "media_design", volunteers: 2, points: 10 },
      { division: "administration", volunteers: 1, points: 10 },
    ]);
    expect(tasksByStatus(snapshot)).toEqual({
      backlog: 1,
      on_hold: 1,
      cancelled: 1,
      preparation: 1,
      in_progress: 1,
      finished: 1,
    });
    expect(activeProjects(snapshot).map((p) => p.id)).toEqual(["p1"]);
  });
});

const worldArb = fc
  .record({
    volunteers: fc.array(fc.record({ division: fc.constantFrom(...divisions), archived: fc.boolean() }), {
      maxLength: 8,
    }),
    tasks: fc.array(
      fc.record({
        status: fc.constantFrom(...taskStatuses),
        completed: fc.integer({ min: -400, max: 0 }),
        due: fc.integer({ min: -400, max: 30 }),
        points: fc.nat({ max: 20 }),
      }),
      { maxLength: 8 },
    ),
    enrollments: fc.array(
      fc.record({
        task: fc.nat({ max: 7 }),
        user: fc.nat({ max: 7 }),
        state: fc.constantFrom(
          "enrolled" as const,
          "in_review" as const,
          "confirmed" as const,
          "withdrawn" as const,
        ),
        day: fc.integer({ min: -400, max: 0 }),
        points: fc.nat({ max: 20 }),
      }),
      { maxLength: 20 },
    ),
  })
  .map((w): Snapshot => ({
    users: w.volunteers.map((v, i) =>
      person(`u${String(i)}`, `V${String(i)}`, { division: v.division, archivedAt: v.archived ? now : null }),
    ),
    projects: [project("p1", "in_progress", 0)],
    tasks: w.tasks.map((t, i) =>
      task(`t${String(i)}`, "p1", {
        status: t.status,
        completedOn: t.status === "finished" ? addDays(today, t.completed) : null,
        dueOn: addDays(today, t.due),
        points: t.points,
      }),
    ),
    enrollments: w.enrollments.map((e, i) =>
      enrollment(`e${String(i)}`, `t${String(e.task)}`, `u${String(e.user)}`, {
        state: e.state,
        enrolledAt: at(e.day),
        reviewedAt: e.state === "confirmed" ? at(e.day) : null,
        confirmedPoints: e.state === "confirmed" ? e.points : null,
      }),
    ),
  }));
const kind = fc.constantFrom("4w" as const, "quarter" as const, "year" as const);

describe("admin view invariants", () => {
  test("INV-P4 admin standings use competition ranking with rank 1 whenever a volunteer exists", () => {
    fc.assert(
      fc.property(worldArb, kind, (world, k) => {
        const standings = topVolunteers(world, analyticsPeriod(k, today));
        if (standings.length > 0) expect(standings[0]?.rank).toBe(1);
        for (const s of standings) {
          expect(s.rank).toBe(1 + standings.filter((o) => o.points > s.points).length);
          const peers = standings.filter((o) => o.division === s.division);
          expect(s.divisionRank).toBe(1 + peers.filter((o) => o.points > s.points).length);
        }
      }),
    );
  });

  test("INV-P5 division shares add up to the total of all standings", () => {
    fc.assert(
      fc.property(worldArb, kind, (world, k) => {
        const period = analyticsPeriod(k, today);
        const total = topVolunteers(world, period).reduce((sum, s) => sum + s.points, 0);
        expect(divisionShares(world, period).reduce((sum, d) => sum + d.points, 0)).toBe(total);
      }),
    );
  });

  test("INV-A1 the completed-on-time kpi is a ratio or null", () => {
    fc.assert(
      fc.property(worldArb, kind, (world, k) => {
        const { completedOnTime, tasksCompleted } = analyticsKpis(world, analyticsPeriod(k, today));
        expect(completedOnTime.current === null).toBe(tasksCompleted.current === 0);
        expect(completedOnTime.previous === null).toBe(tasksCompleted.previous === 0);
        for (const v of [completedOnTime.current, completedOnTime.previous]) {
          if (v !== null) expect(v >= 0 && v <= 1).toBe(true);
        }
      }),
    );
  });

  test("INV-A2 the kpis and weekly series compare with the previous period of the same length", () => {
    fc.assert(
      fc.property(worldArb, kind, (world, k) => {
        const period = analyticsPeriod(k, today);
        const kpis = analyticsKpis(world, period);
        expect(periodLength(kpis.previous)).toBe(periodLength(period));
        expect(kpis.previous.end).toBe(addDays(period.start, -1));
        expect(weeklyPoints(world, period).weeks).toHaveLength(periodLength(period) / 7);
      }),
    );
  });
});
