import { userId } from "@kui/core/shared";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { AnalyticsView } from "./AnalyticsView";
import { xLabelIndexes, yTicks } from "./chart";
import { exportHref } from "./ExportMenu";
import { figure, parsePeriod, rangeLabel, trendOf } from "./format";
import { divisionCounts, mapped, performers, ranked, statusCounts } from "./mapping";
import type { AnalyticsData, AnalyticsSource } from "./model";
import { loadAnalytics, loadingData } from "./queries";

const weeks = [
  "2026-09-08",
  "2026-09-15",
  "2026-09-22",
  "2026-09-29",
  "2026-10-06",
  "2026-10-13",
  "2026-10-20",
  "2026-10-27",
  "2026-11-03",
  "2026-11-10",
  "2026-11-17",
  "2026-11-24",
].map((weekOf, index) => ({ weekOf, current: 10 + index * 0.25, previous: 9.5 + (index % 3) * 0.2 }));

const ready: AnalyticsData = {
  kpis: {
    status: "ready",
    data: {
      dates: { startsOn: "2026-09-01", endsOn: "2026-11-30" },
      activeVolunteers: { current: 48, previous: 44 },
      tasksCompleted: { current: 128, previous: 108 },
      averageWeeklyPoints: { current: 11.3, previous: 9.8 },
      completedOnTime: { current: 0.87, previous: 0.9 },
    },
  },
  pointsTrend: { status: "ready", data: { average: { current: 11.3, previous: 9.8 }, weeks } },
  topVolunteers: {
    status: "ready",
    data: [
      { id: "u1", rank: 1, name: "Winona Rasha Janeesa", division: "media_design", points: 194 },
      { id: "u2", rank: 2, name: "Salsabila Rahma", division: "administration", points: 169 },
      { id: "u3", rank: 2, name: "Aditya Pratama", division: "media_design", points: 169 },
    ],
  },
  divisions: {
    status: "ready",
    data: [
      { division: "administration", volunteers: 16 },
      { division: "media_design", volunteers: 15 },
    ],
  },
  taskStatus: {
    status: "ready",
    data: { finished: 128, inProgress: 21, backlog: 18, preparation: 12, onHold: 6, cancelled: 4 },
  },
  activeProjects: {
    status: "ready",
    data: [{ id: "p1", title: "Batavia Camp 2026", contributors: 45, progress: 0.8, endsOn: "2027-07-10" }],
  },
  topPerformers: {
    status: "ready",
    data: [
      {
        division: "media_design",
        name: "Winona Rasha Janeesa",
        position: "Member",
        points: 194,
        tasksDone: 34,
        activeTasks: 6,
        averageWeeklyPoints: 14.9,
      },
    ],
  },
};

const panelNames = [
  "Key figures",
  "Average points per volunteer, weekly",
  "Top volunteers",
  "Volunteers by division",
  "Tasks by status",
  "Active projects",
  "Top performer by division",
] as const;

const panelKeys: Readonly<Record<(typeof panelNames)[number], keyof AnalyticsData>> = {
  "Key figures": "kpis",
  "Average points per volunteer, weekly": "pointsTrend",
  "Top volunteers": "topVolunteers",
  "Volunteers by division": "divisions",
  "Tasks by status": "taskStatus",
  "Active projects": "activeProjects",
  "Top performer by division": "topPerformers",
};

const panel = (name: string): HTMLElement => screen.getByRole("region", { name });

afterEach(cleanup);

describe("AnalyticsView", () => {
  test("renders every panel with its content", () => {
    render(<AnalyticsView period="quarter" data={ready} />);
    expect(screen.getByRole("heading", { level: 1, name: "Analytics" })).toBeDefined();
    expect(screen.getByText("This quarter, 1 Sep – 30 Nov 2026")).toBeDefined();
    for (const name of panelNames) {
      expect(panel(name).dataset["state"] ?? "content").toBe("content");
    }
    expect(within(panel("Key figures")).getByText("48")).toBeDefined();
    expect(within(panel("Key figures")).getByText("+19%")).toBeDefined();
    expect(within(panel("Key figures")).getByText("−3 pts")).toBeDefined();
    expect(within(panel("Tasks by status")).getByText("Finished share: 68% of 189 tasks")).toBeDefined();
    expect(within(panel("Active projects")).getByText("80% done · Ends 10 Jul")).toBeDefined();
    expect(within(panel("Volunteers by division")).getByText("31 active this quarter")).toBeDefined();
    expect(within(panel("Top volunteers")).getAllByText("169")).toHaveLength(2);
    expect(screen.getByRole("img", { name: /Week of 24 Nov: 12\.8 points/ })).toBeDefined();
  });

  test.each(panelNames)("INV-U1 %s shows only the loading state while loading", (name) => {
    render(<AnalyticsView period="quarter" data={loadingData} />);
    const region = panel(name);
    expect(region.dataset["state"]).toBe("loading");
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(within(region).getByRole("status")).toBeDefined();
    expect(within(region).queryByRole("alert")).toBeNull();
  });

  test.each(panelNames)("INV-U1 an error in %s leaves every other panel's content", (name) => {
    render(<AnalyticsView period="quarter" data={{ ...ready, [panelKeys[name]]: { status: "error" } }} />);
    const region = panel(name);
    expect(region.dataset["state"]).toBe("error");
    expect(within(region).getByRole("alert")).toBeDefined();
    expect(within(region).getByRole("button", { name: "Try again" })).toBeDefined();
    for (const other of panelNames.filter((candidate) => candidate !== name)) {
      expect(panel(other).dataset["state"] ?? "content").toBe("content");
      expect(within(panel(other)).queryByRole("alert")).toBeNull();
    }
  });

  test("INV-U1 empty data shows each panel's empty state", () => {
    render(
      <AnalyticsView
        period="quarter"
        data={{
          ...ready,
          pointsTrend: {
            status: "ready",
            data: {
              average: { current: 0, previous: 0 },
              weeks: weeks.map((week) => ({ ...week, current: 0 })),
            },
          },
          topVolunteers: { status: "ready", data: [] },
          divisions: { status: "ready", data: [] },
          taskStatus: {
            status: "ready",
            data: { finished: 0, inProgress: 0, backlog: 0, preparation: 0, onHold: 0, cancelled: 0 },
          },
          activeProjects: { status: "ready", data: [] },
          topPerformers: { status: "ready", data: [] },
        }}
      />,
    );
    expect(panel("Key figures").dataset["state"] ?? "content").toBe("content");
    for (const name of panelNames.slice(1)) {
      expect(panel(name).dataset["state"]).toBe("empty");
    }
    expect(
      within(panel("Average points per volunteer, weekly")).getByText("No confirmed points in this period"),
    ).toBeDefined();
  });

  test("completed on time shows a dash when there are no finished tasks", () => {
    render(
      <AnalyticsView
        period="quarter"
        data={{
          ...ready,
          kpis: {
            status: "ready",
            data: {
              dates: { startsOn: "2026-09-01", endsOn: "2026-11-30" },
              activeVolunteers: { current: 3, previous: 3 },
              tasksCompleted: { current: 0, previous: 0 },
              averageWeeklyPoints: { current: 0, previous: 0 },
              completedOnTime: { current: null, previous: 0.5 },
            },
          },
        }}
      />,
    );
    expect(within(panel("Key figures")).getAllByText("—")).toHaveLength(2);
  });

  test("the period switch marks the current period", () => {
    render(<AnalyticsView period="year" data={ready} />);
    const year = screen.getByRole("radio", { name: "Year" });
    expect((year as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText(/^This year, /)).toBeDefined();
  });
});

describe("loadAnalytics", () => {
  const ok = <T,>(value: T) => Promise.resolve({ ok: true as const, value });
  const source: AnalyticsSource = {
    kpis: () => Promise.resolve({ ok: false }),
    pointsTrend: () => Promise.reject(new Error("offline")),
    topVolunteers: () => ok([]),
    divisions: () => ok([]),
    taskStatus: () => ok({ finished: 1, inProgress: 0, backlog: 0, preparation: 0, onHold: 0, cancelled: 0 }),
    activeProjects: () => ok([]),
    topPerformers: () => ok([]),
  };

  test("a failing or rejected panel query fails only that panel", async () => {
    const data = await loadAnalytics(source, "quarter");
    expect(data.kpis.status).toBe("error");
    expect(data.pointsTrend.status).toBe("error");
    expect(data.taskStatus.status).toBe("ready");
    expect(data.topVolunteers.status).toBe("ready");
  });
});

describe("format", () => {
  test("figures carry a sign, use a true minus and show a dash without data", () => {
    expect(figure({ current: 48, previous: 44 }, "count")).toEqual({ value: "48", delta: "+4", trend: "up" });
    expect(figure({ current: 40, previous: 44 }, "count").delta).toBe("\u22124");
    expect(figure({ current: 4, previous: 4 }, "count")).toMatchObject({ delta: "\u00b10", trend: "flat" });
    expect(figure({ current: 128, previous: 108 }, "relative").delta).toBe("+19%");
    expect(figure({ current: 5, previous: 0 }, "relative").delta).toBe("+5");
    expect(figure({ current: 11.3, previous: 9.8 }, "decimal")).toEqual({
      value: "11.3",
      delta: "+1.5",
      trend: "up",
    });
    expect(figure({ current: 0.87, previous: 0.9 }, "ratio")).toEqual({
      value: "87%",
      delta: "\u22123 pts",
      trend: "down",
    });
    expect(figure({ current: null, previous: 0.5 }, "ratio")).toEqual({
      value: "\u2014",
      delta: "\u2014",
      trend: "flat",
    });
    expect(figure({ current: 0.5, previous: null }, "ratio")).toMatchObject({
      value: "50%",
      delta: "\u2014",
    });
    expect(trendOf(-1)).toBe("down");
  });

  test("an unknown period falls back to the quarter", () => {
    expect(parsePeriod("year")).toBe("year");
    expect(parsePeriod("decade")).toBe("quarter");
    expect(parsePeriod(undefined)).toBe("quarter");
    expect(parsePeriod(["year"])).toBe("quarter");
  });

  test("ranges read as day and month, with the year at the end", () => {
    expect(rangeLabel("2026-09-01", "2026-11-30")).toBe("1 Sep – 30 Nov 2026");
  });
});

describe("chart", () => {
  test("y ticks cover the largest value in four even steps", () => {
    expect(yTicks(13)).toEqual([0, 5, 10, 15]);
    expect(yTicks(0)).toEqual([0, 0.5, 1, 1.5]);
    expect(yTicks(140)).toEqual([0, 50, 100, 150]);
  });

  test("x labels are spaced and always include the last week", () => {
    expect(xLabelIndexes(12)).toEqual([0, 2, 4, 6, 8, 11]);
    expect(xLabelIndexes(4)).toEqual([0, 1, 2, 3]);
    expect(xLabelIndexes(1)).toEqual([0]);
    expect(xLabelIndexes(0)).toEqual([]);
  });
});

test("export stays disabled until the report export route exists", () => {
  render(<AnalyticsView period="quarter" data={ready} />);
  expect(screen.getByRole("button", { name: "Export report" }).hasAttribute("disabled")).toBe(true);
});

test("exports link to the report route with the format and period", () => {
  expect(exportHref("xlsx", "4w")).toBe("/analytics/export?format=xlsx&period=4w");
});

describe("mapping from the server read model", () => {
  const standing = (
    name: string,
    division: "media_design" | "administration",
    points: number,
    rank: number,
  ) => ({
    userId: userId(name),
    name,
    division,
    position: "ketua_administration" as const,
    points,
    rank,
    divisionRank: 1,
    tasksDone: 4,
    activeTasks: 2,
    averageWeeklyPoints: 1.5,
  });

  test("top volunteers keep the first six standings with their ranks", () => {
    const standings = Array.from({ length: 8 }, (_, index) =>
      standing(`Person ${String(index)}`, "media_design", 100 - index, index + 1),
    );
    const rows = ranked(standings);
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({ rank: 1, name: "Person 0", points: 100 });
  });

  test("top performers take the first standing with points in each division", () => {
    const rows = performers([
      standing("Salsabila Rahma", "administration", 169, 2),
      standing("Nadia Kusuma", "administration", 120, 3),
    ]);
    expect(rows).toEqual([
      {
        division: "administration",
        name: "Salsabila Rahma",
        position: "Division head",
        points: 169,
        tasksDone: 4,
        activeTasks: 2,
        averageWeeklyPoints: 1.5,
      },
    ]);
    expect(performers([standing("Idle", "media_design", 0, 1)])).toEqual([]);
  });

  test("task status keys and division shares map to the panel shapes", () => {
    expect(
      statusCounts({ backlog: 1, preparation: 2, in_progress: 3, finished: 4, on_hold: 5, cancelled: 6 }),
    ).toEqual({ finished: 4, inProgress: 3, backlog: 1, preparation: 2, onHold: 5, cancelled: 6 });
    expect(divisionCounts([{ division: "media_design", volunteers: 3, points: 40 }])).toEqual([
      { division: "media_design", volunteers: 3 },
    ]);
  });

  test("a failed read maps to a failed panel", () => {
    expect(mapped({ ok: false, error: "unavailable" }, () => 1)).toEqual({ ok: false });
    expect(mapped({ ok: true, value: 2 }, (value) => value * 2)).toEqual({ ok: true, value: 4 });
  });
});
