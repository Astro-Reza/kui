import { env } from "node:process";
import { addDays, enrollmentId, projectId, taskId, userId } from "@kui/core/shared";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const load = async () => ({
  projects: await import("./projects"),
  tasks: await import("./tasks"),
  volunteers: await import("./volunteers"),
  workspace: await import("./workspace"),
  board: await import("../queries/tasks"),
  table: await import("../queries/volunteers"),
  recent: await import("../queries/projects"),
  cache: await import("next/cache"),
});

beforeEach(() => {
  vi.resetModules();
  delete env["KUI_MOCK_VIEWER"];
  delete env["KUI_DATA"];
});

describe("guards", () => {
  test("INV-S1 a volunteer is refused before the input is read", async () => {
    env["KUI_MOCK_VIEWER"] = "v1";
    const { tasks } = await load();
    expect(await tasks.createTask({ nonsense: true })).toEqual({ ok: false, error: "unauthorized" });
  });

  test("INV-S1 an archived or unknown viewer is refused", async () => {
    env["KUI_MOCK_VIEWER"] = "v10";
    const { projects } = await load();
    expect(await projects.setProjectStatus({ id: "p-summit", to: "in_progress" })).toEqual({
      ok: false,
      error: "unauthorized",
    });
  });

  test("an admin with malformed input gets invalid_input and nothing changes", async () => {
    const { tasks, board } = await load();
    expect(
      await tasks.createTask({
        projectId: "p-expo",
        title: "X",
        category: "general",
        dueOn: "2027-02-30",
        points: 1,
        spots: 1,
      }),
    ).toEqual({
      ok: false,
      error: "invalid_input",
    });
    const columns = await board.loadTaskBoard();
    expect(columns.ok && columns.value.backlog.some((t) => t.title === "X")).toBe(false);
  });

  test("reads refuse a non-admin viewer", async () => {
    env["KUI_MOCK_VIEWER"] = "v2";
    const { board } = await load();
    expect(await board.loadTaskBoard()).toEqual({ ok: false, error: "unauthorized" });
  });

  test("the turso source without credentials reports unavailable", async () => {
    env["KUI_DATA"] = "turso";
    const { board, tasks } = await load();
    expect(await board.loadTaskBoard()).toEqual({ ok: false, error: "unavailable" });
    expect(await tasks.advanceTask({ id: "t-buddy" })).toEqual({ ok: false, error: "unavailable" });
  });
});

describe("admin actions", () => {
  test("create task lands in backlog and refreshes the admin pages", async () => {
    const { tasks, board, cache } = await load();
    const created = await tasks.createTask({
      projectId: "p-expo",
      title: "Photo booth props",
      category: "media_design",
      dueOn: "2027-12-15",
      points: 8,
      spots: 2,
    });
    expect(created.ok && created.value.status).toBe("backlog");
    const columns = await board.loadTaskBoard();
    expect(columns.ok && columns.value.backlog.map((t) => t.title)).toContain("Photo booth props");
    expect(cache.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(
      await tasks.createTask({
        projectId: "nope",
        title: "X",
        category: "general",
        dueOn: "2027-12-15",
        points: 1,
        spots: 1,
      }),
    ).toEqual({
      ok: false,
      error: "not_found",
    });
  });

  test("INV-P1 finishing a task puts its enrollments in review, and review confirms the points", async () => {
    const { tasks, board } = await load();
    expect((await tasks.advanceTask({ id: "t-orientation-video" })).ok).toBe(true);
    const finished = await board.loadTaskBoard();
    const row = finished.ok ? finished.value.finished.find((t) => t.id === "t-orientation-video") : undefined;
    expect(row).toMatchObject({ inReview: 2, enrolled: 0, completedOn: "2027-12-08" });
    const confirmed = await tasks.reviewEnrollment({ id: "e38", decision: "confirm" });
    expect(confirmed.ok && confirmed.value.confirmedPoints).toBe(20);
    expect(await tasks.reviewEnrollment({ id: "e38", decision: "confirm" })).toEqual({
      ok: false,
      error: "not_in_review",
    });
    expect(await tasks.advanceTask({ id: "t-orientation-video" })).toEqual({
      ok: false,
      error: "already_finished",
    });
    expect(await tasks.reviewEnrollment({ id: "missing", decision: "reject" })).toEqual({
      ok: false,
      error: "not_found",
    });
  });

  test("backlog reason, points and project status go through the core rules", async () => {
    const { tasks, projects } = await load();
    expect(await tasks.setBacklogReason({ id: "t-retreat-rundown", reason: "none" })).toEqual({
      ok: false,
      error: "cancelled",
    });
    expect((await tasks.reactivateTask({ id: "t-retreat-rundown" })).ok).toBe(true);
    expect(await tasks.reactivateTask({ id: "t-retreat-rundown" })).toEqual({
      ok: false,
      error: "not_cancelled",
    });
    expect((await tasks.setBacklogReason({ id: "t-summit-branding", reason: "none" })).ok).toBe(true);
    expect(await tasks.setTaskPoints({ id: "t-culture-mc", points: 3 })).toEqual({
      ok: false,
      error: "finished",
    });
    expect((await tasks.setTaskPoints({ id: "t-expo-booth", points: 20 })).ok).toBe(true);
    expect(await projects.setProjectStatus({ id: "p-culture", to: "in_progress" })).toEqual({
      ok: false,
      error: "illegal_transition",
    });
    expect((await projects.setProjectStatus({ id: "p-exchange", to: "planned" })).ok).toBe(true);
    const created = await projects.createProject({
      title: "Winter Camp",
      type: "camp",
      startsOn: "2028-01-05",
      endsOn: "2028-01-08",
      pointsTarget: 30,
    });
    expect(created.ok && created.value.status).toBe("planned");
    expect(
      await projects.createProject({
        title: " ",
        type: "camp",
        startsOn: "2028-01-05",
        endsOn: "2028-01-08",
        pointsTarget: 30,
      }),
    ).toEqual({
      ok: false,
      error: "invalid_title",
    });
    expect((await projects.setProjectPointsTarget({ id: "p-culture", pointsTarget: 50 })).ok).toBe(true);
    expect(await projects.setProjectPointsTarget({ id: "p-culture", pointsTarget: -1 })).toEqual({
      ok: false,
      error: "invalid_input",
    });
  });

  test("INV-T7 a task cancelled today can be reactivated and keeps its enrollments", async () => {
    const { tasks } = await load();
    const { backend } = await import("../data/select");
    const data = await backend();
    const before = await data.enrollments.byTask(taskId("t-expo-booth"));
    expect((await tasks.setBacklogReason({ id: "t-expo-booth", reason: "cancelled" })).ok).toBe(true);
    expect((await data.tasks.byId(taskId("t-expo-booth")))?.cancelledAt).toBe(data.clock.today());
    expect((await tasks.reactivateTask({ id: "t-expo-booth" })).ok).toBe(true);
    expect(await data.tasks.byId(taskId("t-expo-booth"))).toMatchObject({
      backlogReason: "none",
      cancelledAt: null,
    });
    expect(await data.enrollments.byTask(taskId("t-expo-booth"))).toEqual(before);
  });

  test("INV-T8 a task cancelled more than thirty days ago is hidden at once and purged by the next task write", async () => {
    const { tasks, board } = await load();
    const { backend } = await import("../data/select");
    const data = await backend();
    const rundown = await data.tasks.byId(taskId("t-retreat-rundown"));
    const [signed] = await data.enrollments.byTask(taskId("t-retreat-rundown"));
    if (rundown?.backlogReason !== "cancelled" || signed === undefined) throw new Error("seed");
    const old = { ...rundown, id: taskId("t-retreat-old"), cancelledAt: addDays(data.clock.today(), -45) };
    await data.tasks.save(old);
    await data.enrollments.save({ ...signed, id: enrollmentId("e-old"), taskId: old.id });
    const shown = await board.loadTaskBoard();
    expect(JSON.stringify(shown)).not.toContain("t-retreat-old");
    expect(await data.tasks.byId(taskId("t-retreat-old"))).not.toBeNull();
    expect(await tasks.reactivateTask({ id: "t-retreat-old" })).toEqual({ ok: false, error: "expired" });
    expect(await data.tasks.byId(taskId("t-retreat-old"))).toBeNull();
    expect(await data.enrollments.byTask(taskId("t-retreat-old"))).toEqual([]);
    expect(await data.tasks.byId(taskId("t-retreat-rundown"))).not.toBeNull();
  });

  test("INV-T9 a project cancelled today is reactivated to planned and keeps its tasks", async () => {
    const { projects } = await load();
    const { backend } = await import("../data/select");
    const data = await backend();
    const tasksBefore = await data.tasks.byProject(projectId("p-retreat"));
    expect(await projects.setProjectStatus({ id: "p-webinar", to: "planned" })).toEqual({
      ok: false,
      error: "illegal_transition",
    });
    expect((await projects.setProjectStatus({ id: "p-summit", to: "cancelled" })).ok).toBe(true);
    expect((await data.projects.byId(projectId("p-summit")))?.cancelledAt).toBe(data.clock.today());
    expect((await projects.reactivateProject({ id: "p-retreat" })).ok).toBe(true);
    expect(await data.projects.byId(projectId("p-retreat"))).toMatchObject({
      status: "planned",
      cancelledAt: null,
    });
    expect(await data.tasks.byProject(projectId("p-retreat"))).toEqual(tasksBefore);
    expect(await projects.reactivateProject({ id: "p-retreat" })).toEqual({
      ok: false,
      error: "not_cancelled",
    });
  });

  test("INV-T10 a project cancelled more than thirty days ago is hidden at once and purged with its tasks by the next write", async () => {
    const { projects, recent } = await load();
    const { backend } = await import("../data/select");
    const data = await backend();
    const webinar = await data.projects.byId(projectId("p-webinar"));
    const promo = await data.tasks.byId(taskId("t-webinar-promo"));
    const [signed] = await data.enrollments.byTask(taskId("t-retreat-rundown"));
    if (webinar?.status !== "cancelled" || promo === null || signed === undefined) throw new Error("seed");
    const old = { ...webinar, id: projectId("p-old"), cancelledAt: addDays(data.clock.today(), -45) };
    const oldTask = { ...promo, id: taskId("t-old-promo"), projectId: old.id };
    await data.projects.save(old);
    await data.tasks.save(oldTask);
    await data.enrollments.save({ ...signed, id: enrollmentId("e-old-promo"), taskId: oldTask.id });
    await data.recentViews.save({
      userId: userId("admin-reza"),
      kind: "project",
      refId: old.id,
      viewedAt: data.clock.now(),
    });
    const shown = await recent.loadProjectList("");
    expect(JSON.stringify(shown)).not.toContain("p-old");
    expect(await projects.reactivateProject({ id: "p-old" })).toEqual({ ok: false, error: "expired" });
    expect(await data.projects.byId(old.id)).toBeNull();
    expect(await data.tasks.byId(oldTask.id)).toBeNull();
    expect(await data.enrollments.byTask(oldTask.id)).toEqual([]);
    expect((await data.recentViews.byUser(userId("admin-reza"))).some((v) => v.refId === old.id)).toBe(false);
    expect(await data.projects.byId(projectId("p-retreat"))).not.toBeNull();
  });

  test("volunteers are added, edited and archived", async () => {
    const { volunteers, table } = await load();
    const added = await volunteers.addVolunteer({
      username: "kiki",
      name: "Kiki Amalia",
      email: "kiki@mhs.unj.ac.id",
      nim: null,
      division: "administration",
      position: "member",
    });
    expect(added.ok).toBe(true);
    expect(
      await volunteers.addVolunteer({
        username: "kiki",
        name: "K",
        email: "k@unj.ac.id",
        nim: null,
        division: "administration",
        position: "member",
      }),
    ).toEqual({
      ok: false,
      error: "username_taken",
    });
    const edited = await volunteers.updateVolunteer({
      id: "v3",
      username: "citra.maharani",
      name: "Citra M.",
      email: "citra@mhs.unj.ac.id",
      nim: "1512620003",
      division: "media_design",
      position: "member",
    });
    expect(edited.ok && edited.value.name).toBe("Citra M.");
    expect(
      await volunteers.updateVolunteer({
        id: "admin-reza",
        username: "reza",
        name: "R",
        email: "r@unj.ac.id",
        nim: null,
        division: "media_design",
        position: "member",
      }),
    ).toEqual({
      ok: false,
      error: "not_found",
    });
    expect(await volunteers.archiveVolunteers({ ids: ["v3", "v9", "admin-reza"] })).toEqual({
      ok: true,
      value: { archived: 2 },
    });
    expect(await volunteers.archiveVolunteers({ ids: ["v3"] })).toEqual({ ok: false, error: "not_found" });
    const rows = await table.loadVolunteerTable({ query: "", division: "all", positions: [] });
    expect(rows.ok && rows.value.rows.map((r) => r.id)).not.toContain("v3");
  });

  test("recording a view feeds Recently Opened", async () => {
    const { workspace, recent } = await load();
    expect(await workspace.recordView({ kind: "project", refId: "p-summit" })).toEqual({
      ok: true,
      value: null,
    });
    const projects = await recent.loadRecentProjects();
    expect(projects.ok && projects.value[0]?.id).toBe("p-summit");
  });
});
