import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient, type Client } from "@libsql/client";
import { migrate } from "drizzle-orm/libsql/migrator";
import { enrollmentId, fixedClock, projectId, taskId, userId, type Instant } from "@kui/core/shared";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { fixtureNow, fixtureSeed } from "../mock/fixtures";
import { connect, databaseBackend } from "./backend";

const directory = mkdtempSync(join(tmpdir(), "kui-turso-"));
let client: Client;

beforeAll(async () => {
  client = createClient({ url: `file:${join(directory, "test.db")}` });
  await migrate(connect(client), { migrationsFolder: join(import.meta.dirname, "../../../../../drizzle") });
});

afterAll(() => {
  client.close();
  rmSync(directory, { recursive: true, force: true });
});

const backend = () => databaseBackend(connect(client), fixedClock(fixtureNow));

describe("turso adapter", () => {
  test("round-trips every fixture record unchanged", async () => {
    const data = backend();
    for (const user of fixtureSeed.users) await data.users.save(user);
    for (const project of fixtureSeed.projects) await data.projects.save(project);
    for (const task of fixtureSeed.tasks) await data.tasks.save(task);
    for (const enrollment of fixtureSeed.enrollments) await data.enrollments.save(enrollment);
    for (const view of fixtureSeed.recentViews) await data.recentViews.save(view);
    const snapshot = await data.snapshot.load();
    const byId = <T extends { readonly id: string }>(items: readonly T[]) =>
      [...items].sort((a, b) => a.id.localeCompare(b.id));
    expect(byId(snapshot.users)).toEqual(byId(fixtureSeed.users));
    expect(byId(snapshot.projects)).toEqual(byId(fixtureSeed.projects));
    expect(byId(snapshot.tasks)).toEqual(byId(fixtureSeed.tasks));
    expect(byId(snapshot.enrollments)).toEqual(byId(fixtureSeed.enrollments));
    expect(await data.recentViews.byUser(userId("admin-reza"))).toHaveLength(fixtureSeed.recentViews.length);
  }, 20_000);

  test("saves update in place and lookups filter", async () => {
    const data = backend();
    const project = await data.projects.byId(projectId("p-summit"));
    expect(project?.status).toBe("planned");
    if (project === null) return;
    await data.projects.save({ ...project, title: "Asia Youth Summit 2028" });
    expect((await data.projects.byId(projectId("p-summit")))?.title).toBe("Asia Youth Summit 2028");
    expect(await data.projects.byId(projectId("missing"))).toBeNull();
    expect((await data.tasks.byProject(projectId("p-culture"))).map((t) => t.id).sort()).toEqual([
      "t-culture-mc",
      "t-culture-poster",
      "t-culture-stage",
    ]);
    expect(await data.tasks.byId(taskId("missing"))).toBeNull();
    expect((await data.enrollments.byTask(taskId("t-buddy"))).length).toBe(6);
    expect((await data.enrollments.byUser(userId("v1"))).length).toBe(5);
    expect(await data.users.byId(userId("missing"))).toBeNull();
    const view = fixtureSeed.recentViews[0];
    if (view === undefined) return;
    await data.recentViews.save({ ...view, viewedAt: fixtureNow });
    const views = await data.recentViews.byUser(userId("admin-reza"));
    expect(views.filter((v) => v.refId === view.refId)).toEqual([{ ...view, viewedAt: fixtureNow }]);
    expect(data.ids.next("t")).toMatch(/^t-/);
  });

  test("removing tasks deletes their enrollments and recent views and nothing else", async () => {
    const data = backend();
    const rundown = await data.tasks.byId(taskId("t-retreat-rundown"));
    const [signed] = await data.enrollments.byTask(taskId("t-retreat-rundown"));
    if (rundown === null || signed === undefined) throw new Error("seed");
    await data.tasks.save({ ...rundown, id: taskId("t-retreat-old") });
    await data.enrollments.save({ ...signed, id: enrollmentId("e-old"), taskId: taskId("t-retreat-old") });
    const view = {
      userId: userId("admin-reza"),
      kind: "task" as const,
      refId: taskId("t-retreat-old"),
      viewedAt: fixtureNow,
    };
    await data.recentViews.save(view);
    await data.tasks.remove([]);
    expect(await data.tasks.byId(taskId("t-retreat-old"))).not.toBeNull();
    await data.tasks.remove([taskId("t-retreat-old")]);
    expect(await data.tasks.byId(taskId("t-retreat-old"))).toBeNull();
    expect(await data.enrollments.byTask(taskId("t-retreat-old"))).toEqual([]);
    expect((await data.recentViews.byUser(userId("admin-reza"))).some((v) => v.refId === view.refId)).toBe(
      false,
    );
    expect(await data.tasks.byId(taskId("t-retreat-rundown"))).not.toBeNull();
    expect((await data.enrollments.byTask(taskId("t-retreat-rundown"))).length).toBe(1);
  });

  test("removing projects deletes their tasks, enrollments and recent views and nothing else", async () => {
    const data = backend();
    const webinar = await data.projects.byId(projectId("p-webinar"));
    const promo = await data.tasks.byId(taskId("t-webinar-promo"));
    const [signed] = await data.enrollments.byTask(taskId("t-retreat-rundown"));
    if (webinar === null || promo === null || signed === undefined) throw new Error("seed");
    const oldId = projectId("p-old");
    const oldTaskId = taskId("t-old-promo");
    await data.projects.save({ ...webinar, id: oldId });
    await data.tasks.save({ ...promo, id: oldTaskId, projectId: oldId });
    await data.enrollments.save({ ...signed, id: enrollmentId("e-old-promo"), taskId: oldTaskId });
    const admin = userId("admin-reza");
    await data.recentViews.save({ userId: admin, kind: "project", refId: oldId, viewedAt: fixtureNow });
    await data.recentViews.save({ userId: admin, kind: "task", refId: oldTaskId, viewedAt: fixtureNow });
    await data.projects.remove([]);
    expect(await data.projects.byId(oldId)).not.toBeNull();
    await data.projects.remove([oldId]);
    expect(await data.projects.byId(oldId)).toBeNull();
    expect(await data.tasks.byId(oldTaskId)).toBeNull();
    expect(await data.enrollments.byTask(oldTaskId)).toEqual([]);
    expect(
      (await data.recentViews.byUser(admin)).some((v) => v.refId === oldId || v.refId === oldTaskId),
    ).toBe(false);
    await data.projects.save({ ...webinar, id: oldId });
    await data.projects.remove([oldId]);
    expect(await data.projects.byId(projectId("p-retreat"))).not.toBeNull();
    expect(await data.tasks.byId(taskId("t-retreat-rundown"))).not.toBeNull();
  });

  test("the database rejects records that break the state rules", async () => {
    const task = fixtureSeed.tasks[0];
    if (task === undefined) return;
    await expect(
      client.execute({
        sql: "update tasks set backlog_reason = 'on_hold' where id = ?",
        args: [task.id],
      }),
    ).rejects.toThrow();
    await expect(
      client.execute({
        sql: "update tasks set completed_on = '2027-12-01' where status <> 'finished'",
        args: [],
      }),
    ).rejects.toThrow();
    await expect(
      client.execute({
        sql: "update tasks set backlog_reason = 'cancelled' where id = ?",
        args: [task.id],
      }),
    ).rejects.toThrow();
    await expect(
      client.execute({
        sql: "update projects set status = 'cancelled', held_from = null where status = 'planned'",
        args: [],
      }),
    ).rejects.toThrow();
    await expect(
      client.execute({
        sql: "update projects set cancelled_at = '2027-12-01' where status <> 'cancelled'",
        args: [],
      }),
    ).rejects.toThrow();
    await expect(
      client.execute({
        sql: "update tasks set cancelled_at = '2027-12-01' where backlog_reason <> 'cancelled'",
        args: [],
      }),
    ).rejects.toThrow();
  });

  test("sign-in failures are stored per username and cleared on success", async () => {
    const data = backend();
    const at = "2027-12-08T01:00:00.000Z" as Instant;
    await data.signInFailures.add({ username: "ayu", at });
    await data.signInFailures.add({ username: "bima", at });
    expect(await data.signInFailures.byUsername("ayu")).toEqual([{ username: "ayu", at }]);
    await data.signInFailures.clear("ayu");
    expect(await data.signInFailures.byUsername("ayu")).toEqual([]);
    expect(await data.signInFailures.byUsername("bima")).toHaveLength(1);
  });
});
