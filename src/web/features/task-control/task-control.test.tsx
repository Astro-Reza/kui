import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { startReview, review } from "@kui/core/points";
import { setPoints } from "@kui/core/tasks";
import type { Instant, LocalDate } from "@kui/core/shared";
import { taskId, enrollmentId, userId } from "@kui/core/shared";
import type { Task } from "@kui/core/tasks";
import { TaskControlLive } from "./TaskControlLive";
import { canAdvance, nextTaskStatus, type TaskControlView } from "./model";

const refresh = vi.fn();
const advanceTask = vi.fn();
const setTaskPoints = vi.fn();
const reviewEnrollment = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

vi.mock("../../server/actions/tasks", () => ({
  advanceTask: (input: unknown) => advanceTask(input) as unknown,
  reactivateTask: vi.fn(),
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
  points: 12,
  cancelledAt: null,
  nextStatus: "finished",
  enrollments: [],
};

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

  test("INV-T7 a backlog task with reason none can advance", () => {
    expect(nextTaskStatus("backlog", "none")).toBe("preparation");
    expect(
      canAdvance({
        ...activeView,
        status: "backlog",
        nextStatus: "preparation",
      }),
    ).toBe(true);
    expect(
      canAdvance({
        ...activeView,
        status: "backlog",
        backlogReason: "on_hold",
        nextStatus: null,
      }),
    ).toBe(false);
  });
});

describe("task control panel", () => {
  test("advancing calls the server action", async () => {
    advanceTask.mockResolvedValue({ ok: true, value: {} });
    render(<TaskControlLive view={activeView} />);
    fireEvent.click(screen.getByRole("button", { name: "Move to Finished" }));
    await waitFor(() => {
      expect(advanceTask).toHaveBeenCalledWith({ id: "t-expo-booth" });
    });
  });

  test("finished tasks show confirm controls", async () => {
    reviewEnrollment.mockResolvedValue({ ok: true, value: {} });
    render(
      <TaskControlLive
        view={{
          ...activeView,
          status: "finished",
          nextStatus: null,
          enrollments: [{ id: "e38", name: "Nadia", state: "in_review" }],
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => {
      expect(reviewEnrollment).toHaveBeenCalledWith({ id: "e38", decision: "confirm" });
    });
  });
});
