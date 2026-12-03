import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { reactivateProject } from "@kui/core/projects";
import type { Instant, LocalDate } from "@kui/core/shared";
import { projectId } from "@kui/core/shared";
import type { Project } from "@kui/core/projects";
import { ProjectControlLive } from "./ProjectControlLive";
import { filterRoster, noFilters, planSave, statusChoices, type ProjectControlView } from "./model";

const refresh = vi.fn();
const setStatus = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

const setTarget = vi.fn();
const reactivate = vi.fn();

vi.mock("../../server/actions/projects", () => ({
  reactivateProject: (input: unknown) => reactivate(input) as unknown,
  setProjectPointsTarget: (input: unknown) => setTarget(input) as unknown,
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
  volunteers: [
    {
      id: "v1",
      name: "Aditya Pratama",
      email: "aditya@mhs.unj.ac.id",
      division: "media_design",
      position: "ketua_media_design",
      confirmed: 40,
      tasks: 2,
      goal: "achieved",
    },
    {
      id: "v2",
      name: "Salsabila Rahma",
      email: "salsa@mhs.unj.ac.id",
      division: "administration",
      position: "member",
      confirmed: 10,
      tasks: 1,
      goal: "enroll_more",
    },
  ],
};

const submit = () => {
  const form = document.querySelector("form");
  if (form === null) throw new Error("form missing");
  fireEvent.submit(form);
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

test("INV-T9 a cancelled project offers only reactivate, and saving plans it", () => {
  const cancelled: ProjectControlView = { ...view, status: "cancelled", allowedStatuses: [] };
  expect(statusChoices(cancelled)).toEqual(["cancelled", "reactivate"]);
  expect(planSave(cancelled, { status: "reactivate", pointsTarget: "" })).toEqual({
    ok: true,
    steps: [{ kind: "reactivate" }],
  });
});

test("the save plan validates the target and sets it before the status", () => {
  expect(planSave(view, { status: "planned", pointsTarget: "x" }).ok).toBe(false);
  expect(planSave(view, { status: "cancelled", pointsTarget: "50" })).toEqual({
    ok: true,
    steps: [
      { kind: "target", pointsTarget: 50 },
      { kind: "status", to: "cancelled" },
    ],
  });
});

test("the project roster filters by division and search", () => {
  expect(filterRoster(view.volunteers, { ...noFilters, division: "administration" })).toHaveLength(1);
  expect(filterRoster(view.volunteers, { ...noFilters, search: "aditya" })).toHaveLength(1);
});

test("saving a status change calls the server", async () => {
  setStatus.mockResolvedValue({ ok: true, value: {} });
  render(<ProjectControlLive view={view} formId="edit-project-form" />);
  fireEvent.change(screen.getByLabelText("Status"), { target: { value: "in_progress" } });
  submit();
  await waitFor(() => {
    expect(setStatus).toHaveBeenCalledWith({ id: "p-summit", to: "in_progress" });
  });
  expect(refresh).toHaveBeenCalled();
});

test("an invalid target shows a field error and saves nothing", () => {
  render(<ProjectControlLive view={view} formId="edit-project-form" />);
  fireEvent.change(screen.getByLabelText("Points target"), { target: { value: "1.5" } });
  submit();
  expect(screen.getByText("Enter a whole number, 0 or more.")).toBeTruthy();
  expect(setTarget).not.toHaveBeenCalled();
});

test("a failed save shows the server error", async () => {
  setTarget.mockResolvedValue({ ok: false, error: "invalid_target" });
  render(<ProjectControlLive view={view} formId="edit-project-form" />);
  fireEvent.change(screen.getByLabelText("Points target"), { target: { value: "60" } });
  submit();
  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toContain("Points target must be a whole number");
  });
});

test("a project with no volunteers shows the empty roster state", () => {
  render(<ProjectControlLive view={{ ...view, volunteers: [] }} formId="edit-project-form" />);
  expect(screen.getByText("No volunteers on this project yet")).toBeTruthy();
});

test("the project roster lists volunteers with their goal", () => {
  render(<ProjectControlLive view={view} formId="edit-project-form" />);
  expect(screen.getByText("Aditya Pratama")).toBeTruthy();
  expect(screen.getByText("Enroll in more")).toBeTruthy();
});
