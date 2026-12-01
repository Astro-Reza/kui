import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { parseLocalDate, taskId, type LocalDate } from "@kui/core/shared";
import type { TaskStatus } from "@kui/core/tasks";
import { BoardColumn, ColumnFrame } from "./BoardColumn";
import type { BoardCard, BoardQueries } from "./model";
import { normalizeSearch } from "./model";

const localDate = (value: string): LocalDate => {
  const parsed = parseLocalDate(value);
  if (parsed === null) throw new Error(`not a date: ${value}`);
  return parsed;
};

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

const card = (id: string, title: string, dueOn: string, category: BoardCard["category"]): BoardCard => ({
  id: taskId(id),
  title,
  dueOn: localDate(dueOn),
  category,
});

const columns: Readonly<Record<TaskStatus, readonly BoardCard[]>> = {
  backlog: [
    card("t1", "Prepare Tax Document", "2026-11-21", "general"),
    card("t2", "Budget review", "2026-11-17", "administration"),
  ],
  preparation: [card("t3", "Poster design", "2026-11-24", "media_design")],
  in_progress: [],
  finished: [],
};

const queries = (failing?: TaskStatus): BoardQueries => ({
  column: (status) =>
    Promise.resolve(
      status === failing ? { ok: false, error: "unavailable" } : { ok: true, value: columns[status] },
    ),
});

const taskHref = (id: string) => `/design-system?open=${id}` as const;

const column = async (status: TaskStatus, search = "", failing?: TaskStatus) =>
  render(await BoardColumn({ status, queries: queries(failing), search, path: "/design-system", taskHref }));

const region = (name: string) => screen.getByRole("region", { name });

afterEach(() => {
  cleanup();
  refresh.mockClear();
});

test("a column names its status and lists its cards with due date and category", async () => {
  await column("backlog");
  expect(screen.getByRole("heading", { level: 2, name: "Backlog" })).toBeDefined();
  const link = within(region("Backlog")).getByRole("link", { name: /Prepare Tax Document/ });
  expect(link.getAttribute("href")).toBe("/design-system?open=t1");
  expect(within(link).getByText("21 November 2026")).toBeDefined();
  expect(within(link).getByText("General")).toBeDefined();
  expect(within(region("Backlog")).getByText("Administration")).toBeDefined();
});

test("an empty column shows its own empty state", async () => {
  await column("in_progress");
  const panel = region("In-Progress");
  expect(panel.dataset["state"]).toBe("empty");
  expect(within(panel).getByText("No tasks in In-Progress")).toBeDefined();
  expect(within(panel).getByText("Tasks move here from Preparation.")).toBeDefined();
});

test("INV-U1 a failing column shows its error and Try again reloads", async () => {
  await column("preparation", "", "preparation");
  const panel = region("Preparation");
  expect(panel.dataset["state"]).toBe("error");
  expect(within(panel).getByText("Couldn't load this column")).toBeDefined();
  fireEvent.click(within(panel).getByRole("button", { name: "Try again" }));
  expect(refresh).toHaveBeenCalledTimes(1);
});

test("INV-U1 one failing column leaves the other columns' content", async () => {
  render(
    <>
      {await BoardColumn({ status: "backlog", queries: queries("backlog"), search: "", path: "/", taskHref })}
      {await BoardColumn({
        status: "preparation",
        queries: queries("backlog"),
        search: "",
        path: "/",
        taskHref,
      })}
    </>,
  );
  expect(region("Backlog").dataset["state"]).toBe("error");
  expect(within(region("Preparation")).getByText("Poster design")).toBeDefined();
});

test("INV-U1 a loading column is busy and shows no cards", () => {
  render(<ColumnFrame status="finished" state={{ kind: "loading", layout: "kanban" }} />);
  const panel = region("Finished");
  expect(panel.getAttribute("aria-busy")).toBe("true");
  expect(within(panel).queryByRole("link")).toBeNull();
});

test("search keeps matching cards and a column without matches offers to clear it", async () => {
  await column("backlog", "budget");
  expect(within(region("Backlog")).getByText("Budget review")).toBeDefined();
  expect(within(region("Backlog")).queryByText("Prepare Tax Document")).toBeNull();
  cleanup();
  await column("backlog", "poster");
  const panel = region("Backlog");
  expect(panel.dataset["state"]).toBe("no-results");
  expect(within(panel).getByText("No tasks match “poster”")).toBeDefined();
  expect(within(panel).getByRole("button", { name: "Clear search" })).toBeDefined();
});

test("an empty column stays empty rather than no-results while searching", async () => {
  await column("finished", "poster");
  expect(region("Finished").dataset["state"]).toBe("empty");
});

test("the search term is read from the first query value and trimmed", () => {
  expect(normalizeSearch(undefined)).toBe("");
  expect(normalizeSearch("  poster ")).toBe("poster");
  expect(normalizeSearch(["visa", "x"])).toBe("visa");
});
