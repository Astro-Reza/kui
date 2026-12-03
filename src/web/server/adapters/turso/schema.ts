import { divisions, positions } from "@kui/core/people";
import { projectStatuses, projectTypes } from "@kui/core/projects";
import { enrollmentStates } from "@kui/core/enrollment";
import { backlogReasons, taskCategories, taskStatuses } from "@kui/core/tasks";
import { sql } from "drizzle-orm";
import { check, index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

const inList = (column: string, values: readonly string[]): string =>
  `${column} in (${values.map((v) => `'${v}'`).join(", ")})`;

const oneOf = (column: string, values: readonly string[]) => sql.raw(inList(column, values));

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    username: text("username").notNull().unique(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    nim: text("nim"),
    role: text("role", { enum: ["admin", "volunteer"] }).notNull(),
    position: text("position", { enum: positions }).notNull(),
    division: text("division", { enum: divisions }),
    archivedAt: text("archived_at"),
  },
  () => [
    check("users_role", oneOf("role", ["admin", "volunteer"])),
    check("users_position", oneOf("position", positions)),
    check("users_division", sql.raw(`division is null or ${inList("division", divisions)}`)),
    check("users_volunteer_division", sql`role <> 'volunteer' or division is not null`),
  ],
);

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    type: text("type", { enum: projectTypes }).notNull(),
    startsOn: text("starts_on").notNull(),
    endsOn: text("ends_on").notNull(),
    status: text("status", { enum: projectStatuses }).notNull(),
    heldFrom: text("held_from", { enum: ["planned", "in_progress"] }),
    cancelledAt: text("cancelled_at"),
    pointsTarget: integer("points_target").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  () => [
    check("projects_type", oneOf("type", projectTypes)),
    check("projects_status", oneOf("status", projectStatuses)),
    check("projects_held_from", sql`(status = 'on_hold') = (held_from is not null)`),
    check("projects_cancelled_at_iff_cancelled", sql`(status = 'cancelled') = (cancelled_at is not null)`),
    check("projects_target", sql`points_target >= 0`),
  ],
);

export const tasks = sqliteTable(
  "tasks",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    title: text("title").notNull(),
    category: text("category", { enum: taskCategories }).notNull(),
    dueOn: text("due_on").notNull(),
    points: integer("points").notNull(),
    spots: integer("spots").notNull(),
    status: text("status", { enum: taskStatuses }).notNull(),
    backlogReason: text("backlog_reason", { enum: backlogReasons }).notNull(),
    position: integer("position").notNull(),
    completedOn: text("completed_on"),
    cancelledAt: text("cancelled_at"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    index("tasks_project").on(table.projectId),
    check("tasks_category", oneOf("category", taskCategories)),
    check("tasks_status", oneOf("status", taskStatuses)),
    check("tasks_backlog_reason", oneOf("backlog_reason", backlogReasons)),
    check("tasks_reason_only_in_backlog", sql`status = 'backlog' or backlog_reason = 'none'`),
    check(
      "tasks_cancelled_at_iff_cancelled",
      sql`(backlog_reason = 'cancelled') = (cancelled_at is not null)`,
    ),
    check("tasks_completed_iff_finished", sql`(status = 'finished') = (completed_on is not null)`),
    check("tasks_counts", sql`points >= 0 and spots >= 1`),
  ],
);

export const enrollments = sqliteTable(
  "enrollments",
  {
    id: text("id").primaryKey(),
    taskId: text("task_id")
      .notNull()
      .references(() => tasks.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    state: text("state", { enum: enrollmentStates }).notNull(),
    enrolledAt: text("enrolled_at").notNull(),
    withdrawnAt: text("withdrawn_at"),
    reviewedAt: text("reviewed_at"),
    reviewedBy: text("reviewed_by").references(() => users.id),
    confirmedPoints: integer("confirmed_points"),
  },
  (table) => [
    index("enrollments_task").on(table.taskId),
    index("enrollments_user").on(table.userId),
    check("enrollments_state", oneOf("state", enrollmentStates)),
    check("enrollments_confirmed_points", sql`(state = 'confirmed') = (confirmed_points is not null)`),
  ],
);

export const openTabs = sqliteTable(
  "open_tabs",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    kind: text("kind", { enum: ["task", "project"] }).notNull(),
    refId: text("ref_id").notNull(),
    openedAt: text("opened_at").notNull(),
    position: integer("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.kind, table.refId] }),
    check("open_tabs_kind", oneOf("kind", ["task", "project"])),
    check("open_tabs_position", sql`position >= 0`),
  ],
);

export const recentViews = sqliteTable(
  "recent_views",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    kind: text("kind", { enum: ["task", "project"] }).notNull(),
    refId: text("ref_id").notNull(),
    viewedAt: text("viewed_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.kind, table.refId] }),
    check("recent_views_kind", oneOf("kind", ["task", "project"])),
  ],
);

export const signInFailures = sqliteTable(
  "sign_in_failures",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    username: text("username").notNull(),
    at: text("at").notNull(),
  },
  (table) => [index("sign_in_failures_username").on(table.username)],
);
