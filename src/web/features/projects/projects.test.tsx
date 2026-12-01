import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ProjectsToolbar } from "./ProjectsToolbar";
import type { Loaded, ProjectsQueries, ProjectStats, ProjectSummary } from "./model";
import { ListPanel, RecentPanel, StatsPanel } from "./panels";
import {
  contributorsLabel,
  countByStatus,
  dateRange,
  editedAgo,
  matchSearch,
  normalizeSearch,
  statCards,
  typeLabel,
} from "./view";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

vi.mock("next/form", () => ({
  default: ({ children, action }: { readonly children: ReactElement; readonly action: string }) => (
    <form action={action}>{children}</form>
  ),
}));

const now = "2026-03-08T05:00:00Z";

const batavia: ProjectSummary = {
  id: "batavia",
  title: "Batavia Camp 2026",
  type: "camp",
  startsOn: "2026-07-06",
  endsOn: "2026-07-10",
  status: "planned",
  updatedAt: "2026-03-07T14:00:00Z",
  contributors: 45,
};

const sut: ProjectSummary = {
  ...batavia,
  id: "sut",
  title: "SUT Camp",
  startsOn: "2026-07-15",
  endsOn: "2026-07-25",
  contributors: 15,
};

const stats: ProjectStats = { total: 7, planned: 2, in_progress: 2, on_hold: 1, cancelled: 1, finished: 1 };

const ok = <T,>(value: T): Promise<Loaded<T>> => Promise.resolve({ ok: true, value });
const failed = <T,>(): Promise<Loaded<T>> => Promise.resolve({ ok: false, error: "unavailable" });

const queries = (overrides: Partial<ProjectsQueries> = {}): ProjectsQueries => ({
  now: () => Promise.resolve(now),
  stats: () => ok(stats),
  list: () => ok([batavia, sut]),
  recentlyOpened: () => ok([batavia]),
  ...overrides,
});

const href = (id: string) => `/projects?open=${id}` as const;

const region = (name: string) => screen.getByRole("region", { name });

afterEach(() => {
  cleanup();
  refresh.mockClear();
});

describe("view", () => {
  test("a date range names weekday, day, month and year of both ends", () => {
    expect(dateRange("2026-07-06", "2026-07-10")).toBe("Monday, 6 July 2026 - Friday, 10 July 2026");
  });

  test("a one-day project shows a single date", () => {
    expect(dateRange("2026-05-16", "2026-05-16")).toBe("Saturday, 16 May 2026");
  });

  test.each([
    ["2026-03-08T04:59:30Z", "Edited just now"],
    ["2026-03-08T04:20:00Z", "Edited 40m ago"],
    ["2026-03-07T14:00:00Z", "Edited 15h ago"],
    ["2026-03-05T05:00:00Z", "Edited 3d ago"],
    ["2026-03-09T05:00:00Z", "Edited just now"],
  ])("edited at %s reads %s", (updatedAt, label) => {
    expect(editedAgo(updatedAt, now)).toBe(label);
  });

  test("contributors use singular for one", () => {
    expect(contributorsLabel(1)).toBe("1 Contributor");
    expect(contributorsLabel(45)).toBe("45 Contributors");
  });

  test("type labels are capitalized", () => {
    expect([typeLabel("camp"), typeLabel("event"), typeLabel("conference"), typeLabel("other")]).toEqual([
      "Camp",
      "Event",
      "Conference",
      "Other",
    ]);
  });

  test("stats count every status and planned projects only in the total", () => {
    expect(
      countByStatus(["planned", "in_progress", "in_progress", "on_hold", "cancelled", "finished"]),
    ).toEqual({
      total: 6,
      planned: 1,
      in_progress: 2,
      on_hold: 1,
      cancelled: 1,
      finished: 1,
    });
  });

  test("stat cards follow the design order", () => {
    expect(statCards(stats).map((card) => card.label)).toEqual([
      "Projects",
      "Finished",
      "In-Progress",
      "On Hold",
      "Cancelled",
    ]);
  });

  test("search matches titles without case and keeps every project when empty", () => {
    expect(matchSearch([batavia, sut], "BATAVIA")).toEqual([batavia]);
    expect(matchSearch([batavia, sut], "")).toEqual([batavia, sut]);
  });

  test("search params are trimmed and the first value wins", () => {
    expect(normalizeSearch("  sut ")).toBe("sut");
    expect(normalizeSearch(["camp", "other"])).toBe("camp");
    expect(normalizeSearch(undefined)).toBe("");
  });
});

describe("stats panel", () => {
  test("shows the five stat cards", async () => {
    render(await StatsPanel({ queries: queries() }));
    const panel = region("Project stats");
    expect(within(panel).getByText("In-Progress")).toBeDefined();
    expect(within(panel).getByText("7")).toBeDefined();
    expect(panel.dataset["state"]).toBe("content");
  });

  test("is empty when there are no projects", async () => {
    render(
      await StatsPanel({
        queries: queries({
          stats: () => ok({ total: 0, planned: 0, in_progress: 0, on_hold: 0, cancelled: 0, finished: 0 }),
        }),
      }),
    );
    expect(within(region("Project stats")).getByText("No projects yet")).toBeDefined();
  });

  test("shows an error with Try again that refreshes", async () => {
    render(await StatsPanel({ queries: queries({ stats: failed }) }));
    const panel = region("Project stats");
    expect(within(panel).getByRole("alert")).toBeDefined();
    expect(within(panel).getByText("Couldn't load project stats")).toBeDefined();
    fireEvent.click(within(panel).getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

describe("recently opened panel", () => {
  test("lists the recently opened projects as cards", async () => {
    render(await RecentPanel({ queries: queries(), projectHref: href }));
    const link = within(region("Recently opened")).getByRole("link", { name: /Batavia Camp 2026/ });
    expect(link.getAttribute("href")).toBe("/projects?open=batavia");
    expect(within(link).getByText("Edited 15h ago")).toBeDefined();
    expect(within(link).getByText("| 45 Contributors")).toBeDefined();
  });

  test("is empty when nothing was opened", async () => {
    render(await RecentPanel({ queries: queries({ recentlyOpened: () => ok([]) }), projectHref: href }));
    expect(within(region("Recently opened")).getByText("Nothing opened yet")).toBeDefined();
  });

  test("shows its own error", async () => {
    render(await RecentPanel({ queries: queries({ recentlyOpened: failed }), projectHref: href }));
    expect(within(region("Recently opened")).getByText("Couldn't load recently opened")).toBeDefined();
  });
});

describe("project list panel", () => {
  test("lists every project when the search is empty", async () => {
    render(await ListPanel({ queries: queries(), projectHref: href, search: "" }));
    expect(within(region("Projects")).getAllByRole("listitem")).toHaveLength(2);
  });

  test("filters by search", async () => {
    render(await ListPanel({ queries: queries(), projectHref: href, search: "sut" }));
    const items = within(region("Projects")).getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(within(region("Projects")).getByText("SUT Camp")).toBeDefined();
  });

  test("shows no results with Clear search when nothing matches", async () => {
    render(await ListPanel({ queries: queries(), projectHref: href, search: "batavia 2030" }));
    const panel = region("Projects");
    expect(panel.dataset["state"]).toBe("no-results");
    expect(within(panel).getByText("No projects match “batavia 2030”")).toBeDefined();
    const clear = within(panel).getByRole("button", { name: "Clear search" });
    expect(clear.closest("form")?.getAttribute("action")).toBe("/projects");
  });

  test("is empty with the create action when the viewer can create", async () => {
    render(
      await ListPanel({
        queries: queries({ list: () => ok([]) }),
        projectHref: href,
        search: "",
        createAction: <button type="button">Create project</button>,
      }),
    );
    const panel = region("Projects");
    expect(within(panel).getByText("No projects yet")).toBeDefined();
    expect(within(panel).getByRole("button", { name: "Create project" })).toBeDefined();
  });

  test("is empty without an action when no create action is given", async () => {
    render(await ListPanel({ queries: queries({ list: () => ok([]) }), projectHref: href, search: "" }));
    expect(within(region("Projects")).queryByRole("button")).toBeNull();
  });

  test("shows its own error", async () => {
    render(await ListPanel({ queries: queries({ list: failed }), projectHref: href, search: "" }));
    expect(within(region("Projects")).getByText("Couldn't load projects")).toBeDefined();
  });
});

describe("page", () => {
  test("one failing panel keeps the other panels' content", async () => {
    const broken = queries({ list: failed });
    render(
      <>
        {await StatsPanel({ queries: broken })}
        {await RecentPanel({ queries: broken, projectHref: href })}
        {await ListPanel({ queries: broken, projectHref: href, search: "" })}
      </>,
    );
    expect(region("Project stats").dataset["state"]).toBe("content");
    expect(region("Recently opened").dataset["state"]).toBe("content");
    expect(region("Projects").dataset["state"]).toBe("error");
  });

  test("the toolbar searches by q and keeps the undesigned Sort and View disabled", () => {
    render(<ProjectsToolbar search="sut" />);
    const search = screen.getByRole("searchbox", { name: "Search projects" });
    expect(search.getAttribute("name")).toBe("q");
    expect((search as HTMLInputElement).value).toBe("sut");
    expect(screen.getByRole("button", { name: "Sort" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "View" }).hasAttribute("disabled")).toBe(true);
  });

  test("a create action replaces the disabled Create button", () => {
    render(<ProjectsToolbar search="" create={<button type="button">Create project</button>} />);
    expect(screen.getByRole("button", { name: "Create project" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Create" })).toBeNull();
  });
});
