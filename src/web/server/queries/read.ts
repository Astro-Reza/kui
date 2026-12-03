import { withoutPurgeable, type Snapshot } from "@kui/core/admin";
import type { Admin, Volunteer } from "@kui/core/people";
import { err, ok, type LocalDate, type Result } from "@kui/core/shared";
import { currentViewer } from "../auth/viewer";
import type { Backend } from "../data/backend";
import { backend } from "../data/select";

export type ReadError = "unavailable" | "unauthorized";

interface ReadContext {
  readonly data: Backend;
  readonly viewer: Admin;
  readonly snapshot: Snapshot;
  readonly today: LocalDate;
}

export const adminRead = async <T>(
  build: (context: ReadContext) => Promise<T> | T,
): Promise<Result<T, ReadError>> => {
  const data = await backend().catch(() => null);
  if (data === null) return err("unavailable");
  const viewer = await currentViewer(data).catch(() => undefined);
  if (viewer === undefined) return err("unavailable");
  if (viewer?.role !== "admin") return err("unauthorized");
  try {
    const today = data.clock.today();
    const snapshot = withoutPurgeable(await data.snapshot.load(), today);
    return ok(await build({ data, viewer, snapshot, today }));
  } catch {
    return err("unavailable");
  }
};

interface VolunteerReadContext {
  readonly data: Backend;
  readonly viewer: Volunteer;
  readonly snapshot: Snapshot;
  readonly today: LocalDate;
}

export const volunteerRead = async <T>(
  build: (context: VolunteerReadContext) => Promise<T> | T,
): Promise<Result<T, ReadError>> => {
  const data = await backend().catch(() => null);
  if (data === null) return err("unavailable");
  const viewer = await currentViewer(data).catch(() => undefined);
  if (viewer === undefined) return err("unavailable");
  if (viewer?.role !== "volunteer") return err("unauthorized");
  try {
    const today = data.clock.today();
    const snapshot = withoutPurgeable(await data.snapshot.load(), today);
    return ok(await build({ data, viewer, snapshot, today }));
  } catch {
    return err("unavailable");
  }
};
