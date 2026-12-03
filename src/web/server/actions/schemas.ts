import { divisions, positions } from "@kui/core/people";
import { projectStatuses, projectTypes } from "@kui/core/projects";
import { enrollmentId, parseLocalDate, projectId, taskId, userId, type LocalDate } from "@kui/core/shared";
import { backlogReasons, taskCategories } from "@kui/core/tasks";
import { z } from "zod";

const localDate = z
  .string()
  .refine((value) => parseLocalDate(value) !== null)
  .transform((value) => value as LocalDate);

const count = z.number().int().nonnegative();

const projectIdSchema = z.string().min(1).transform(projectId);
const taskIdSchema = z.string().min(1).transform(taskId);
const userIdSchema = z.string().min(1).transform(userId);
const enrollmentIdSchema = z.string().min(1).transform(enrollmentId);

export const projectInput = z.object({
  title: z.string(),
  type: z.enum(projectTypes),
  startsOn: localDate,
  endsOn: localDate,
  pointsTarget: count,
});

export const projectRef = z.object({ id: projectIdSchema });
export const projectStatusInput = z.object({ id: projectIdSchema, to: z.enum(projectStatuses) });
export const projectTargetInput = z.object({ id: projectIdSchema, pointsTarget: count });

export const taskInput = z.object({
  projectId: projectIdSchema,
  title: z.string(),
  category: z.enum(taskCategories),
  dueOn: localDate,
  points: count,
  spots: count,
});

export const taskRef = z.object({ id: taskIdSchema });
export const backlogReasonInput = z.object({ id: taskIdSchema, reason: z.enum(backlogReasons) });
export const pointsInput = z.object({ id: taskIdSchema, points: count });
export const reviewInput = z.object({ id: enrollmentIdSchema, decision: z.enum(["confirm", "reject"]) });

export const volunteerInput = z.object({
  username: z.string(),
  name: z.string(),
  email: z.string(),
  nim: z.string().min(1).nullable(),
  division: z.enum(divisions),
  position: z.enum(positions),
});

export const volunteerUpdate = volunteerInput.extend({ id: userIdSchema });
export const archiveInput = z.object({ ids: z.array(userIdSchema).min(1) });

export const viewInput = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("project"), refId: projectIdSchema }),
  z.object({ kind: z.literal("task"), refId: taskIdSchema }),
]);
