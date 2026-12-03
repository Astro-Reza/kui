import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { reactivateProject } from "@kui/core/projects";
import type { Instant, LocalDate } from "@kui/core/shared";
import { projectId } from "@kui/core/shared";
import type { Project } from "@kui/core/projects";
import { ProjectControlLive } from "./ProjectControlLive";
import type { ProjectControlView } from "./model";

const refresh = vi.fn();
const setStatus = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

vi.mock("../../server/actions/projects", () => ({
  reactivateProject: vi.fn(),
  setProjectPointsTarget: vi.fn(),
  setProjectStatus: (input: unknown) => setStatus(input) as unknown,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const now = "2027-12-08T01:00:00.000Z" as Instant;
const today = "2027-12-08" as LocalDate;

const planned: Project = {
  id: projectId("p1"),
  title: "Camp",
  type: "camp",
  startsOn: today,
  endsOn: today,
  pointsTarget: 20,
  status: "planned",
  heldFrom: null,
  cancelledAt: null,
  createdAt: now,
  updatedAt: now,
};

const view: ProjectControlView = {
  id: "p-summit",
  title: "Summit",
  type: "conference",
  status: "planned",
  pointsTarget: 40,
  startsOn: "2027-11-01",
  endsOn: "2027-11-05",
  allowedStatuses: ["in_progress", "on_hold", "cancelled"],
};

test("INV-T9 reactivating a cancelled project returns it to planned", () => {
  const cancelled = {
    ...planned,
    status: "cancelled" as const,
    heldFrom: null,
    cancelledAt: today,
  };
  const result = reactivateProject(cancelled, today, now);
  expect(result.ok && result.value.status).toBe("planned");
  expect(result.ok && result.value.cancelledAt).toBeNull();
});

test("project status actions call the server", async () => {
  setStatus.mockResolvedValue({ ok: true, value: {} });
  render(<ProjectControlLive view={view} />);
  fireEvent.click(screen.getByRole("button", { name: "Start project" }));
  await waitFor(() => {
    expect(setStatus).toHaveBeenCalledWith({ id: "p-summit", to: "in_progress" });
  });
});
