import { enrollmentStates, type Enrollment } from "@kui/core/enrollment";
import { divisions, positions, type SignInFailure, type User } from "@kui/core/people";
import { projectTypes, type Project } from "@kui/core/projects";
import {
  enrollmentId,
  parseInstant,
  parseLocalDate,
  projectId,
  taskId,
  userId,
  type Instant,
  type LocalDate,
} from "@kui/core/shared";
import { taskCategories, type Task } from "@kui/core/tasks";
import type { OpenTab, RecentView } from "@kui/core/workspace";
import { z } from "zod";
import type * as schema from "./schema";

const localDate = z
  .string()
  .refine((v) => parseLocalDate(v) !== null)
  .transform((v) => v as LocalDate);
const instant = z
  .string()
  .refine((v) => parseInstant(v) !== null)
  .transform((v) => v as Instant);
const count = z.number().int().nonnegative();

const personFields = {
  id: z.string().transform(userId),
  username: z.string(),
  name: z.string(),
  email: z.string(),
  nim: z.string().nullable(),
  position: z.enum(positions),
  archivedAt: instant.nullable(),
};

const userRow = z.discriminatedUnion("role", [
  z.object({ ...personFields, role: z.literal("volunteer"), division: z.enum(divisions) }),
  z.object({ ...personFields, role: z.literal("admin"), division: z.enum(divisions).nullable() }),
]);

const projectRow = z
  .object({
    id: z.string().transform(projectId),
    title: z.string(),
    type: z.enum(projectTypes),
    startsOn: localDate,
    endsOn: localDate,
    pointsTarget: count,
    createdAt: instant,
    updatedAt: instant,
  })
  .and(
    z.union([
      z.object({
        status: z.enum(["planned", "in_progress", "finished"]),
        heldFrom: z.null(),
        cancelledAt: z.null(),
      }),
      z.object({ status: z.literal("cancelled"), heldFrom: z.null(), cancelledAt: localDate }),
      z.object({
        status: z.literal("on_hold"),
        heldFrom: z.enum(["planned", "in_progress"]),
        cancelledAt: z.null(),
      }),
    ]),
  );

const taskRow = z
  .object({
    id: z.string().transform(taskId),
    projectId: z.string().transform(projectId),
    title: z.string(),
    category: z.enum(taskCategories),
    dueOn: localDate,
    points: count,
    spots: count,
    position: z.number().int(),
    createdAt: instant,
    updatedAt: instant,
  })
  .and(
    z.union([
      z.object({
        status: z.literal("backlog"),
        backlogReason: z.enum(["none", "on_hold"]),
        completedOn: z.null(),
        cancelledAt: z.null(),
      }),
      z.object({
        status: z.literal("backlog"),
        backlogReason: z.literal("cancelled"),
        completedOn: z.null(),
        cancelledAt: localDate,
      }),
      z.object({
        status: z.enum(["preparation", "in_progress"]),
        backlogReason: z.literal("none"),
        completedOn: z.null(),
        cancelledAt: z.null(),
      }),
      z.object({
        status: z.literal("finished"),
        backlogReason: z.literal("none"),
        completedOn: localDate,
        cancelledAt: z.null(),
      }),
    ]),
  );

const enrollmentRow = z.object({
  id: z.string().transform(enrollmentId),
  taskId: z.string().transform(taskId),
  userId: z.string().transform(userId),
  state: z.enum(enrollmentStates),
  enrolledAt: instant,
  withdrawnAt: instant.nullable(),
  reviewedAt: instant.nullable(),
  reviewedBy: z.string().transform(userId).nullable(),
  confirmedPoints: count.nullable(),
});

const recentViewRow = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("project"),
    refId: z.string().transform(projectId),
    userId: z.string().transform(userId),
    viewedAt: instant,
  }),
  z.object({
    kind: z.literal("task"),
    refId: z.string().transform(taskId),
    userId: z.string().transform(userId),
    viewedAt: instant,
  }),
]);

const openTabRow = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("project"),
    refId: z.string().transform(projectId),
    userId: z.string().transform(userId),
    openedAt: instant,
    position: z.number().int().nonnegative(),
  }),
  z.object({
    kind: z.literal("task"),
    refId: z.string().transform(taskId),
    userId: z.string().transform(userId),
    openedAt: instant,
    position: z.number().int().nonnegative(),
  }),
]);

const failureRow = z.object({ username: z.string(), at: instant });

export const toUser = (row: typeof schema.users.$inferSelect): User => userRow.parse(row);
export const toProject = (row: typeof schema.projects.$inferSelect): Project => projectRow.parse(row);
export const toTask = (row: typeof schema.tasks.$inferSelect): Task => taskRow.parse(row);
export const toEnrollment = (row: typeof schema.enrollments.$inferSelect): Enrollment =>
  enrollmentRow.parse(row);
export const toRecentView = (row: typeof schema.recentViews.$inferSelect): RecentView =>
  recentViewRow.parse(row);
export const toOpenTab = (row: typeof schema.openTabs.$inferSelect): OpenTab => openTabRow.parse(row);
export const toFailure = (row: typeof schema.signInFailures.$inferSelect): SignInFailure =>
  failureRow.parse(row);
