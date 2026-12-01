import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import type { TaskStats } from "@kui/core/admin";
import { parseLocalDate, projectId, taskId, type LocalDate } from "@kui/core/shared";
import { CreateTask } from "./CreateTask";
import { CreateTaskDialog } from "./CreateTaskDialog";
import type { ListCard, ProjectOption, TaskListQueries } from "./model";
import { ListPanel, RecentPanel, StatsPanel } from "./panels";
import { RecordOpenedTask } from "./RecordOpenedTask";
import { TaskSection } from "./TaskSection";

const localDate = (value: string): LocalDate => {
  const parsed = parseLocalDate(value);
  if (parsed === null) throw new Error(`not a date: ${value}`);
  return parsed;
};

const refresh = vi.fn();
const createTask = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

const recordView = vi.fn();

vi.mock("../../server/actions/workspace", () => ({
  recordView: (input: unknown) => recordView(input) as unknown,
}));

vi.mock("../../server/actions/tasks", () => ({
  createTask: (input: unknown) => createTask(input) as unknown,
}));

const card = (id: string, title: string, dueOn: string): ListCard => ({
  id: taskId(id),
  title,
  dueOn: localDate(dueOn),
  category: "administration",
});

const cards = [
  card("t1", "Budget Review Meeting", "2026-12-15"),
  card("t2", "Visa letter drafts", "2027-01-10"),
];

const stats: TaskStats = {
  total: 74,
  backlog: 30,
  on_hold: 15,
  cancelled: 8,
  preparation: 10,
  in_progress: 12,
  finished: 192,
};

const projects: readonly ProjectOption[] = [{ id: projectId("p1"), title: "Batavia Camp 2027" }];

const unavailable = () => Promise.resolve({ ok: false as const, error: "unavailable" });

const queries = (overrides: Partial<TaskListQueries> = {}): TaskListQueries => ({
  stats: () => Promise.resolve({ ok: true, value: stats }),
  recent: () => Promise.resolve({ ok: true, value: cards.slice(0, 1) }),
  list: () => Promise.resolve({ ok: true, value: cards }),
  projects: () => Promise.resolve({ ok: true, value: projects }),
  ...overrides,
});

const taskHref = (id: string) => `/design-system?open=${id}` as const;

const listPanel = async (overrides: Partial<TaskListQueries> = {}, search = "") =>
  render(
    await ListPanel({
      queries: queries(overrides),
      category: "administration",
      taskHref,
      search,
      path: "/design-system",
      createAction: <button type="button">Create task</button>,
    }),
  );

const region = (name: string) => screen.getByRole("region", { name });

afterEach(() => {
  cleanup();
  refresh.mockClear();
  createTask.mockReset();
});

test("the stats row shows the five task counts in design order", async () => {
  render(await StatsPanel({ queries: queries(), category: "administration" }));
  const row = region("Task stats");
  const labels = within(row).getAllByText(/^(Task|Finished|In-Progress|On Hold|Cancelled)$/);
  expect(labels.map((label) => [label.textContent, label.nextElementSibling?.textContent])).toEqual([
    ["Task", "74"],
    ["Finished", "192"],
    ["In-Progress", "12"],
    ["On Hold", "15"],
    ["Cancelled", "8"],
  ]);
});

test("INV-U1 stats fail as one unit and Try again reloads", async () => {
  render(await StatsPanel({ queries: queries({ stats: unavailable }), category: "general" }));
  const panel = region("Task stats");
  expect(panel.dataset["state"]).toBe("error");
  expect(within(panel).getByText("Couldn't load task stats")).toBeDefined();
  fireEvent.click(within(panel).getByRole("button", { name: "Try again" }));
  expect(refresh).toHaveBeenCalledTimes(1);
});

test("INV-U1 a failing task list leaves recently opened intact", async () => {
  render(
    <>
      {await RecentPanel({ queries: queries({ list: unavailable }), category: "administration", taskHref })}
      {await ListPanel({
        queries: queries({ list: unavailable }),
        category: "administration",
        taskHref,
        search: "",
        path: "/",
      })}
    </>,
  );
  expect(within(region("Task")).getByText("Couldn't load tasks")).toBeDefined();
  expect(
    within(region("Recently opened")).getByRole("link", { name: /Budget Review Meeting/ }),
  ).toBeDefined();
});

test("INV-U1 a loading section is busy and shows no cards", () => {
  render(<TaskSection title="Task" state={{ kind: "loading", layout: "list" }} />);
  expect(region("Task").getAttribute("aria-busy")).toBe("true");
  expect(screen.queryByRole("link")).toBeNull();
});

test("task cards show the title, due date and category and link to the task", async () => {
  await listPanel();
  const link = screen.getByRole("link", { name: /Visa letter drafts/ });
  expect(link.getAttribute("href")).toBe("/design-system?open=t2");
  expect(within(link).getByText("10 January 2027")).toBeDefined();
  expect(within(link).getByText("Administration")).toBeDefined();
});

test("recently opened has its own empty state", async () => {
  render(
    await RecentPanel({
      queries: queries({ recent: () => Promise.resolve({ ok: true, value: [] }) }),
      category: "general",
      taskHref,
    }),
  );
  expect(region("Recently opened").dataset["state"]).toBe("empty");
  expect(screen.getByText("Nothing opened yet")).toBeDefined();
});

test("an empty category names it and carries the create action", async () => {
  await listPanel({ list: () => Promise.resolve({ ok: true, value: [] }) });
  const panel = region("Task");
  expect(within(panel).getByText("No Administration tasks yet")).toBeDefined();
  expect(within(panel).getByText("Create a task and pick the Administration category.")).toBeDefined();
  expect(within(panel).getByRole("button", { name: "Create task" })).toBeDefined();
});

test("search keeps matching tasks and no results offers to clear it", async () => {
  await listPanel({}, "visa");
  expect(screen.getByText("Visa letter drafts")).toBeDefined();
  expect(screen.queryByText("Budget Review Meeting")).toBeNull();
  cleanup();
  await listPanel({}, "poster");
  const panel = region("Task");
  expect(panel.dataset["state"]).toBe("no-results");
  expect(within(panel).getByText("No tasks match “poster”")).toBeDefined();
  expect(within(panel).getByRole("button", { name: "Clear search" })).toBeDefined();
});

test("create task is unavailable while projects can't load", async () => {
  render(
    await CreateTask({
      category: "general",
      placement: "toolbar",
      queries: queries({ projects: unavailable }),
    }),
  );
  expect(screen.getByRole("button", { name: "Create" }).hasAttribute("disabled")).toBe(true);
});

const fill = (name: string, value: string) => {
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
};

const openDialog = () => {
  render(<CreateTaskDialog projects={projects} category="administration" placement="toolbar" />);
  fireEvent.click(screen.getByRole("button", { name: "Create" }));
};

test("the create dialog sends the form to createTask with the tab's category preselected", async () => {
  createTask.mockResolvedValue({ ok: true, value: {} });
  openDialog();
  expect(screen.getByRole("radio", { name: "Administration" })).toHaveProperty("checked", true);
  fill("Task title", "Certificate Data Check");
  fill("Due date", "2027-12-15");
  fill("Points", "25");
  fill("Spots", "2");
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Create task" }));
    await Promise.resolve();
  });
  expect(createTask).toHaveBeenCalledWith({
    projectId: "p1",
    title: "Certificate Data Check",
    category: "administration",
    dueOn: "2027-12-15",
    points: 25,
    spots: 2,
  });
  expect(screen.queryByLabelText("Task title")).toBeNull();
});

test("a rejected title shows the field error and keeps the dialog open", async () => {
  createTask.mockResolvedValue({ ok: false, error: "invalid_title" });
  openDialog();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Create task" }));
    await Promise.resolve();
  });
  expect(screen.getByText("Enter a task title.")).toBeDefined();
  expect(screen.getByLabelText("Task title").getAttribute("aria-invalid")).toBe("true");
});

test("an unavailable backend shows an inline alert in the dialog", async () => {
  createTask.mockResolvedValue({ ok: false, error: "unavailable" });
  openDialog();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Create task" }));
    await Promise.resolve();
  });
  expect(within(screen.getByRole("alert")).getByText("Couldn't create the task")).toBeDefined();
});

test("opening a task records it once for recently opened", () => {
  render(<RecordOpenedTask taskId="t9" />);
  expect(recordView).toHaveBeenCalledWith({ kind: "task", refId: "t9" });
  expect(recordView).toHaveBeenCalledTimes(1);
});
