import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { startReview, review } from "@kui/core/points";
import { setPoints } from "@kui/core/tasks";
import type { Instant, LocalDate } from "@kui/core/shared";
import { taskId, enrollmentId, userId } from "@kui/core/shared";
import type { Task } from "@kui/core/tasks";
import { TaskControlLive } from "./TaskControlLive";
import {
  filterRoster,
  lastActiveLabel,
  noFilters,
  planSave,
  rosterOf,
  statusChoices,
  type TaskControlView,
  type TaskVolunteer,
} from "./model";

const refresh = vi.fn();
const advanceTask = vi.fn();
const setTaskPoints = vi.fn();
const reviewEnrollment = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

const reactivateTask = vi.fn();

vi.mock("../../server/actions/tasks", () => ({
  advanceTask: (input: unknown) => advanceTask(input) as unknown,
  reactivateTask: (input: unknown) => reactivateTask(input) as unknown,
  reviewEnrollment: (input: unknown) => reviewEnrollment(input) as unknown,
  setBacklogReason: vi.fn(),
  setTaskPoints: (input: unknown) => setTaskPoints(input) as unknown,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;

const activeView: TaskControlView = {
  id: "t-expo-booth",
  title: "Expo booth",
  projectTitle: "Expo",
  status: "in_progress",
  backlogReason: "none",
  category: "general",
  dueOn: "2027-12-20",
  points: 12,
  cancelledAt: null,
  volunteers: [],
  topPoints: 200,
  now,
  today,
};

const volunteer = (overrides: Partial<TaskVolunteer>): TaskVolunteer => ({
  id: "e1",
  userId: "v1",
  name: "Nadia Kusuma",
  email: "nadia@mhs.unj.ac.id",
  division: "media_design",
  position: "member",
  points: 120,
  activeTasks: 2,
  lastActiveAt: "2027-12-08T00:35:00.000Z",
  state: "enrolled",
  ...overrides,
});

const roster: readonly TaskVolunteer[] = [
  volunteer({ id: "e1", name: "Nadia Kusuma", state: "in_review" }),
  volunteer({
    id: "e2",
    userId: "v2",
    name: "Salsabila Rahma",
    email: "salsa@mhs.unj.ac.id",
    division: "administration",
    position: "ketua_administration",
    points: 169,
    state: "in_review",
  }),
  volunteer({
    id: "e3",
    userId: "v3",
    name: "Farhan Maulana",
    email: "farhan@mhs.unj.ac.id",
    points: 90,
    state: "confirmed",
  }),
  volunteer({ id: "e4", userId: "v4", name: "Withdrawn Person", state: "withdrawn" }),
];

const finishedView: TaskControlView = { ...activeView, status: "finished", volunteers: roster };

describe("rules", () => {
  test("INV-P1 enrollments enter review only when the task is finished", () => {
    const enrolled = {
      id: enrollmentId("e1"),
      taskId: taskId("t0"),
      userId: userId("v1"),
      state: "enrolled" as const,
      enrolledAt: now,
      withdrawnAt: null,
      reviewedAt: null,
      reviewedBy: null,
      confirmedPoints: null,
    };
    const finished = { id: taskId("t0"), status: "finished", points: 5 } as Task;
    const active = { id: taskId("t0"), status: "in_progress", points: 5 } as Task;
    expect(startReview(finished, [enrolled])[0]?.state).toBe("in_review");
    expect(startReview(active, [enrolled])[0]?.state).toBe("enrolled");
  });

  test("INV-P2 only confirm sets confirmedPoints to the task points", () => {
    const enrollment = {
      id: enrollmentId("e1"),
      taskId: taskId("t0"),
      userId: userId("v1"),
      state: "in_review" as const,
      enrolledAt: now,
      withdrawnAt: null,
      reviewedAt: null,
      reviewedBy: null,
      confirmedPoints: null,
    };
    const task = { id: taskId("t0"), status: "finished", points: 9 } as Task;
    const admin = {
      id: userId("a1"),
      role: "admin" as const,
      division: null,
      username: "admin",
      name: "Admin",
      email: "admin@kui.id",
      nim: null,
      position: "member" as const,
      archivedAt: null,
    };
    const confirmed = review(enrollment, task, admin, "confirm", now);
    expect(confirmed.ok && confirmed.value.confirmedPoints).toBe(9);
    const rejected = review(enrollment, task, admin, "reject", now);
    expect(rejected.ok && rejected.value.confirmedPoints).toBeNull();
  });

  test("INV-T4 points change only before the task is finished", () => {
    const active = {
      status: "in_progress",
      points: 3,
      updatedAt: now,
    } as Task;
    const done = { ...active, status: "finished", completedOn: today } as Task;
    expect(setPoints(active, 4, now).ok).toBe(true);
    expect(setPoints(done, 4, now)).toEqual({ ok: false, error: "finished" });
  });

  test("INV-T7 a cancelled task can only be reactivated, which plans a reactivate step", () => {
    const cancelled: TaskControlView = {
      ...activeView,
      status: "backlog",
      backlogReason: "cancelled",
      cancelledAt: today,
    };
    expect(statusChoices(cancelled)).toEqual(["cancelled", "reactivate"]);
    expect(planSave(cancelled, { status: "reactivate", points: "abc" })).toEqual({
      ok: true,
      steps: [{ kind: "reactivate" }],
    });
  });

  test("INV-T4 the save plan rejects points that are not a whole number", () => {
    expect(planSave(activeView, { status: "in_progress", points: "-1" })).toEqual({
      ok: false,
      errors: { points: "Enter a whole number, 0 or more." },
    });
    expect(planSave(activeView, { status: "in_progress", points: "2.5" }).ok).toBe(false);
  });

  test("an on-hold backlog task must come off hold before it can advance", () => {
    const held: TaskControlView = { ...activeView, status: "backlog", backlogReason: "on_hold" };
    expect(statusChoices(held)).toEqual(["on_hold", "backlog", "cancelled"]);
  });

  test("the save plan sets points before moving status forward", () => {
    expect(planSave(activeView, { status: "finished", points: "15" })).toEqual({
      ok: true,
      steps: [{ kind: "points", points: 15 }, { kind: "advance" }],
    });
    expect(planSave(activeView, { status: "in_progress", points: "12" })).toEqual({ ok: true, steps: [] });
  });

  test("the roster drops withdrawn volunteers and filters by division, role and search", () => {
    const visible = rosterOf(roster);
    expect(visible.map((row) => row.id)).toEqual(["e2", "e1", "e3"]);
    expect(filterRoster(visible, { ...noFilters, division: "administration" })).toHaveLength(1);
    expect(filterRoster(visible, { ...noFilters, role: "division_head" })).toHaveLength(1);
    expect(filterRoster(visible, { ...noFilters, search: "NADIA" })).toHaveLength(1);
  });

  test("last active reads in minutes, hours, then days", () => {
    expect(lastActiveLabel("2027-12-08T00:35:00.000Z", now)).toBe("25 min ago");
    expect(lastActiveLabel("2027-12-07T22:00:00.000Z", now)).toBe("3 h ago");
    expect(lastActiveLabel("2027-12-05T01:00:00.000Z", now)).toBe("3 days ago");
    expect(lastActiveLabel(null, now)).toBe("Never");
  });
});

const submit = () => {
  const form = document.querySelector("form");
  if (form === null) throw new Error("form missing");
  fireEvent.submit(form);
};

describe("edit task window", () => {
  test("saving a new status calls the matching server action", async () => {
    advanceTask.mockResolvedValue({ ok: true, value: {} });
    render(<TaskControlLive view={activeView} />);
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "finished" } });
    submit();
    await waitFor(() => {
      expect(advanceTask).toHaveBeenCalledWith({ id: "t-expo-booth" });
    });
    expect(refresh).toHaveBeenCalled();
  });

  test("invalid points show a field error and save nothing", () => {
    render(<TaskControlLive view={activeView} />);
    fireEvent.change(screen.getByLabelText("Points"), { target: { value: "-4" } });
    submit();
    expect(screen.getByText("Enter a whole number, 0 or more.")).toBeTruthy();
    expect(setTaskPoints).not.toHaveBeenCalled();
  });

  test("saving with no changes says so", () => {
    render(<TaskControlLive view={activeView} />);
    submit();
    expect(screen.getByRole("status").textContent).toContain("There are no changes to save.");
  });

  test("a failed save shows the server error", async () => {
    setTaskPoints.mockResolvedValue({ ok: false, error: "finished" });
    render(<TaskControlLive view={activeView} />);
    fireEvent.change(screen.getByLabelText("Points"), { target: { value: "20" } });
    submit();
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain(
        "Points cannot change after the task is finished.",
      );
    });
  });

  test("an empty task shows the empty roster state", () => {
    render(<TaskControlLive view={activeView} />);
    expect(screen.getByText("No volunteers on this task yet")).toBeTruthy();
  });

  test("confirming one volunteer in review calls the server", async () => {
    reviewEnrollment.mockResolvedValue({ ok: true, value: {} });
    render(<TaskControlLive view={finishedView} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm points for Nadia Kusuma" }));
    await waitFor(() => {
      expect(reviewEnrollment).toHaveBeenCalledWith({ id: "e1", decision: "confirm" });
    });
  });

  test("bulk confirm reviews only the selected volunteers in review", async () => {
    reviewEnrollment.mockResolvedValue({ ok: true, value: {} });
    render(<TaskControlLive view={finishedView} />);
    fireEvent.click(screen.getByLabelText("Select all rows"));
    expect(screen.getByText("3 selected")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Confirm 2" }));
    await waitFor(() => {
      expect(reviewEnrollment).toHaveBeenCalledTimes(2);
    });
    expect(reviewEnrollment).toHaveBeenCalledWith({ id: "e1", decision: "confirm" });
    expect(reviewEnrollment).toHaveBeenCalledWith({ id: "e2", decision: "confirm" });
  });

  test("a division filter with no matches offers to clear the filters", () => {
    render(<TaskControlLive view={{ ...finishedView, volunteers: roster.slice(0, 1) }} />);
    fireEvent.click(screen.getByLabelText(/Administration/));
    expect(screen.getByText("No volunteers match these filters")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Nadia Kusuma")).toBeTruthy();
  });
});
