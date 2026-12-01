import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AdminHome } from "./AdminHome";
import {
  assigneeLabel,
  dateRange,
  editedAgo,
  longDate,
  shortDate,
  type AdminHomeSources,
  type LatestProject,
  type OngoingProject,
  type PanelLoad,
  type PanelSource,
  type TopPerformers,
  type UpcomingTask,
} from "./model";

afterEach(cleanup);

const now = "2027-12-08T03:00:00Z";

const top: TopPerformers = {
  overall: { name: "Winona Rasha Janeesa Foo", points: 177 },
  divisions: [
    { division: "administration", performer: { name: "Raka Pratama", points: 45 } },
    { division: "media_design", performer: { name: "Qoni Aulia", points: 40 } },
  ],
};

const ongoing: readonly OngoingProject[] = [
  { id: "p1", title: "SUT Camp", progress: 0.68, startsOn: "2026-07-03", endsOn: "2026-07-10" },
];

const latest: readonly LatestProject[] = [
  {
    id: "p2",
    href: "/",
    title: "Batavia Camp 2026",
    type: "camp",
    startsOn: "2026-07-06",
    endsOn: "2026-07-10",
    contributors: 45,
    updatedAt: "2027-12-07T12:00:00Z",
  },
  {
    id: "p3",
    href: "/",
    title: "Tech Innovators Summit 2026",
    type: "conference",
    startsOn: "2026-08-01",
    endsOn: "2026-08-03",
    contributors: 30,
    updatedAt: "2027-12-07T17:00:00Z",
  },
];

const task = (id: string, title: string, dueOn: string, assignees: readonly string[]): UpcomingTask => ({
  id,
  href: "/",
  title,
  dueOn,
  assignees,
});

const ready = <T,>(data: T): PanelSource<T> => ({
  initial: { status: "ready", data },
  reload: () => Promise.resolve({ status: "ready", data }),
});

const sources = (overrides: Partial<AdminHomeSources> = {}): AdminHomeSources => ({
  now,
  topPerformers: ready(top),
  ongoingProjects: ready(ongoing),
  latestProjects: ready(latest),
  upcomingTasks: {
    general: ready([
      task("t2", "Event Preparation", "2027-12-20", []),
      task("t1", "Prepare Tax Document", "2027-12-10", ["Hanna"]),
    ]),
    media_design: ready([task("t3", "Poster IITB 2027", "2027-12-11", ["Qoni", "Maya", "Liam"])]),
    administration: ready([task("t4", "Certificate Data Check", "2027-12-12", ["Raka"])]),
  },
  ...overrides,
});

const region = (name: string) => screen.getByRole("region", { name });

const panelNames = [
  "Top performing volunteer",
  "On-going projects",
  "Projects",
  "Upcoming tasks",
  "Media & Design tasks",
  "Administration tasks",
] as const;

describe("content", () => {
  test("renders every panel of the design with its data", () => {
    render(<AdminHome sources={sources()} />);
    expect(screen.getByRole("heading", { level: 1, name: "Homepage" })).toBeDefined();
    for (const name of panelNames) expect(region(name).dataset["state"]).toBe("content");

    const leaderboard = region("Top performing volunteer");
    expect(within(leaderboard).getByText("Winona Rasha Janeesa Foo")).toBeDefined();
    expect(within(leaderboard).getByText("177")).toBeDefined();
    expect(within(leaderboard).getByText("Administration")).toBeDefined();
    expect(within(leaderboard).getByText("Media & Design")).toBeDefined();
    expect(within(leaderboard).queryByText("Hospitality")).toBeNull();
    expect(leaderboard.querySelector("svg")).not.toBeNull();

    const progress = region("On-going projects");
    expect(within(progress).getByText("SUT Camp")).toBeDefined();
    expect(within(progress).getByText("3/7/2026")).toBeDefined();
    expect(within(progress).getByRole("progressbar", { name: "SUT Camp progress" })).toBeDefined();
  });

  test("lists projects in the order given with dates, type and contributors", () => {
    render(<AdminHome sources={sources()} />);
    const titles = within(region("Projects"))
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(["Batavia Camp 2026", "Tech Innovators Summit 2026"]);
    expect(screen.getByText("Edited 10h ago")).toBeDefined();
    expect(screen.getByText("Monday, 6 July 2026 - Friday, 10 July 2026")).toBeDefined();
    expect(screen.getByText("Conference")).toBeDefined();
    expect(screen.getByText("| 45 Contributors")).toBeDefined();
  });

  test("lists upcoming tasks in the order given in all three category panels", () => {
    render(<AdminHome sources={sources()} />);
    const general = within(region("Upcoming tasks"))
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(general).toEqual(["Event Preparation", "Prepare Tax Document"]);
    expect(within(region("Upcoming tasks")).getByText("20 December 2027")).toBeDefined();
    expect(within(region("Media & Design tasks")).getByText("Qoni +2")).toBeDefined();
    expect(within(region("Administration tasks")).getByText("Certificate Data Check")).toBeDefined();
  });
});

const loading = <T,>(): PanelSource<T> => ({
  initial: { status: "loading" },
  reload: () => Promise.resolve({ status: "loading" }),
});

const failing = <T,>(): PanelSource<T> => ({
  initial: { status: "error" },
  reload: () => Promise.resolve({ status: "error" }),
});

const emptyTasks = {
  general: ready<readonly UpcomingTask[]>([]),
  media_design: ready<readonly UpcomingTask[]>([]),
  administration: ready<readonly UpcomingTask[]>([]),
};

describe("states", () => {
  test("INV-U1 every panel shows its loading state on its own", () => {
    render(
      <AdminHome
        sources={sources({
          topPerformers: loading(),
          ongoingProjects: loading(),
          latestProjects: loading(),
          upcomingTasks: { general: loading(), media_design: loading(), administration: loading() },
        })}
      />,
    );
    for (const name of panelNames) {
      const panel = region(name);
      expect(panel.dataset["state"]).toBe("loading");
      expect(panel.getAttribute("aria-busy")).toBe("true");
      expect(within(panel).getByRole("status")).toBeDefined();
    }
  });

  test("INV-U1 empty panels explain themselves and offer create actions only when given", () => {
    render(
      <AdminHome
        sources={sources({
          topPerformers: ready<TopPerformers>({ overall: null, divisions: [] }),
          ongoingProjects: ready<readonly OngoingProject[]>([]),
          latestProjects: ready<readonly LatestProject[]>([]),
          upcomingTasks: emptyTasks,
        })}
        createProject={<button type="button">Create project</button>}
        createTask={<button type="button">Create task</button>}
      />,
    );
    for (const name of panelNames) expect(region(name).dataset["state"]).toBe("empty");
    expect(within(region("Top performing volunteer")).getByText("No confirmed points yet")).toBeDefined();
    expect(within(region("Top performing volunteer")).queryByRole("button")).toBeNull();
    expect(within(region("On-going projects")).getByRole("button", { name: "Create project" })).toBeDefined();
    expect(within(region("Upcoming tasks")).getByText("No upcoming General tasks")).toBeDefined();
    expect(within(region("Administration tasks")).getByRole("button", { name: "Create task" })).toBeDefined();
  });

  test("INV-U1 empty panels show no action when the viewer cannot fix them", () => {
    render(
      <AdminHome
        sources={sources({
          ongoingProjects: ready<readonly OngoingProject[]>([]),
          upcomingTasks: emptyTasks,
        })}
      />,
    );
    expect(within(region("On-going projects")).queryByRole("button")).toBeNull();
    expect(within(region("Upcoming tasks")).queryByRole("button")).toBeNull();
  });

  test("INV-U1 a failing panel shows its error and never removes another panel's content", () => {
    render(<AdminHome sources={sources({ ongoingProjects: failing() })} />);
    const failed = region("On-going projects");
    expect(failed.dataset["state"]).toBe("error");
    expect(within(failed).getByText("Couldn't load ongoing projects")).toBeDefined();
    expect(within(failed).getByRole("button", { name: "Try again" })).toBeDefined();
    for (const name of panelNames.filter((panel) => panel !== "On-going projects")) {
      expect(region(name).dataset["state"]).toBe("content");
      expect(within(region(name)).queryByRole("alert")).toBeNull();
    }
  });
});

describe("try again", () => {
  test("reloads only the failing panel and shows the result", async () => {
    const reloadProjects = vi.fn((): Promise<PanelLoad<readonly OngoingProject[]>> =>
      Promise.resolve({ status: "ready", data: ongoing }),
    );
    const reloadTop = vi.fn((): Promise<PanelLoad<TopPerformers>> =>
      Promise.resolve({ status: "ready", data: top }),
    );
    render(
      <AdminHome
        sources={sources({
          ongoingProjects: { initial: { status: "error" }, reload: reloadProjects },
          topPerformers: { initial: { status: "ready", data: top }, reload: reloadTop },
        })}
      />,
    );
    fireEvent.click(within(region("On-going projects")).getByRole("button", { name: "Try again" }));
    expect(region("On-going projects").dataset["state"]).toBe("loading");
    expect(await screen.findByText("SUT Camp")).toBeDefined();
    expect(region("On-going projects").dataset["state"]).toBe("content");
    expect(reloadProjects).toHaveBeenCalledTimes(1);
    expect(reloadTop).not.toHaveBeenCalled();
  });

  test("shows the error again when the reload itself fails", async () => {
    const reload = vi.fn((): Promise<PanelLoad<readonly UpcomingTask[]>> =>
      Promise.reject(new Error("offline")),
    );
    render(
      <AdminHome
        sources={sources({
          upcomingTasks: { ...sources().upcomingTasks, general: { initial: { status: "error" }, reload } },
        })}
      />,
    );
    fireEvent.click(within(region("Upcoming tasks")).getByRole("button", { name: "Try again" }));
    expect(await within(region("Upcoming tasks")).findByRole("alert")).toBeDefined();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe("formatting", () => {
  test("dates follow the design", () => {
    expect(shortDate("2026-07-03")).toBe("3/7/2026");
    expect(longDate("2026-11-21")).toBe("21 November 2026");
    expect(dateRange("2026-08-01", "2026-08-03")).toBe("Saturday, 1 August 2026 - Monday, 3 August 2026");
  });

  test("edited time counts minutes, hours, then days", () => {
    expect(editedAgo("2027-12-08T02:30:00Z", now)).toBe("Edited 30m ago");
    expect(editedAgo("2027-12-07T12:00:00Z", now)).toBe("Edited 15h ago");
    expect(editedAgo("2027-12-05T03:00:00Z", now)).toBe("Edited 3d ago");
  });

  test("assignees collapse to the first name and a count", () => {
    expect(assigneeLabel([])).toBe("No one enrolled");
    expect(assigneeLabel(["Hanna"])).toBe("Hanna");
    expect(assigneeLabel(["Qoni", "Maya"])).toBe("Qoni +1");
  });
});
