import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  loadActiveProjects,
  loadAnalyticsKpis,
  loadDivisionShares,
  loadTasksByStatus,
  loadTopVolunteers,
  loadWeeklyPoints,
} from "./analytics";
import { loadLatestProjects, loadOngoingProjects, loadTopPerformers, loadUpcomingTasks } from "./home";
import { loadProjectList, loadProjectStats, loadRecentProjects } from "./projects";
import { loadRecentTasks, loadTaskColumn, loadTaskList, loadTaskStats } from "./tasks";
import { loadVolunteerTable } from "./volunteers";

beforeEach(() => {
  vi.resetModules();
});

const value = <T>(result: { ok: true; value: T } | { ok: false; error: string }): T => {
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

describe("admin queries on the mock fixtures at 2027-12-08", () => {
  test("homepage panels", async () => {
    const top = value(await loadTopPerformers());
    expect(top.overall?.name).toBe("Ayu Lestari");
    expect(top.byDivision.administration?.name).toBe("Bima Saputra");
    expect(value(await loadOngoingProjects()).map((p) => p.id)).toEqual(["p-orientation", "p-expo"]);
    expect(value(await loadLatestProjects())[0]?.id).toBe("p-exchange");
    expect(value(await loadUpcomingTasks("general")).map((t) => t.id)).toEqual([
      "t-buddy",
      "t-campus-tour",
      "t-expo-ushers",
    ]);
  });

  test("projects page", async () => {
    expect(value(await loadProjectStats())).toEqual({
      total: 6,
      planned: 1,
      in_progress: 2,
      on_hold: 1,
      cancelled: 1,
      finished: 1,
    });
    expect(value(await loadProjectList("expo")).map((p) => p.id)).toEqual(["p-expo"]);
    expect(value(await loadRecentProjects()).map((p) => p.id)).toEqual(["p-orientation", "p-expo"]);
  });

  test("tasks page", async () => {
    expect(value(await loadTaskColumn("in_progress")).map((t) => t.id)).toEqual([
      "t-orientation-video",
      "t-expo-social",
    ]);
    expect(value(await loadTaskStats("media_design"))).toMatchObject({ total: 5, on_hold: 1, finished: 1 });
    expect(value(await loadTaskList("administration", "")).length).toBe(5);
    expect(value(await loadRecentTasks("general")).map((t) => t.id)).toEqual(["t-buddy"]);
  });

  test("volunteers page", async () => {
    const table = value(await loadVolunteerTable({ query: "", division: "all", positions: [] }));
    expect(table.rows).toHaveLength(9);
    expect(table.today).toBe("2027-12-08");
  });

  test("analytics page", async () => {
    const kpis = value(await loadAnalyticsKpis("4w"));
    expect(kpis.period).toEqual({ start: "2027-11-11", end: "2027-12-08" });
    expect(kpis.tasksCompleted.current).toBe(2);
    expect(value(await loadWeeklyPoints("quarter")).weeks).toHaveLength(13);
    expect(value(await loadTopVolunteers("year"))[0]?.rank).toBe(1);
    expect(value(await loadDivisionShares("4w"))).toHaveLength(2);
    expect(value(await loadTasksByStatus()).cancelled).toBe(1);
    expect(value(await loadActiveProjects())).toHaveLength(2);
  });
});
