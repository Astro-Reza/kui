import type { Admin, User, Volunteer } from "@kui/core/people";
import { err, type Result } from "@kui/core/shared";
import type { z } from "zod";
import { currentViewer } from "../auth/viewer";
import type { Backend } from "../data/backend";
import { backend } from "../data/select";

export type GuardError = "unauthorized" | "invalid_input" | "unavailable";

interface Context<V extends User, I> {
  readonly viewer: V;
  readonly input: I;
  readonly data: Backend;
}

type Handler<V extends User, S extends z.ZodType, T, E> = (
  context: Context<V, z.infer<S>>,
) => Promise<Result<T, E>>;

const guarded =
  <V extends User>(accepts: (user: User) => user is V) =>
  <S extends z.ZodType, T, E extends string>(schema: S, handler: Handler<V, S, T, E>) =>
  async (raw: unknown): Promise<Result<T, E | GuardError>> => {
    const data = await backend().catch(() => null);
    if (data === null) return err("unavailable");
    const viewer = await currentViewer(data).catch(() => undefined);
    if (viewer === undefined) return err("unavailable");
    if (viewer === null || !accepts(viewer)) return err("unauthorized");
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return err("invalid_input");
    return handler({ viewer, input: parsed.data, data }).catch(() => err("unavailable"));
  };

const isAdmin = (user: User): user is Admin => user.role === "admin";
const isVolunteer = (user: User): user is Volunteer => user.role === "volunteer";

export const adminAction = guarded(isAdmin);
export const volunteerAction = guarded(isVolunteer);
