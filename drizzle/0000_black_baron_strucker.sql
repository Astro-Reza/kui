CREATE TABLE `enrollments` (
	`id` text PRIMARY KEY NOT NULL,
	`task_id` text NOT NULL,
	`user_id` text NOT NULL,
	`state` text NOT NULL,
	`enrolled_at` text NOT NULL,
	`withdrawn_at` text,
	`reviewed_at` text,
	`reviewed_by` text,
	`confirmed_points` integer,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reviewed_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "enrollments_state" CHECK(state in ('enrolled', 'withdrawn', 'in_review', 'confirmed', 'rejected')),
	CONSTRAINT "enrollments_confirmed_points" CHECK((state = 'confirmed') = (confirmed_points is not null))
);
--> statement-breakpoint
CREATE INDEX `enrollments_task` ON `enrollments` (`task_id`);--> statement-breakpoint
CREATE INDEX `enrollments_user` ON `enrollments` (`user_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`type` text NOT NULL,
	`starts_on` text NOT NULL,
	`ends_on` text NOT NULL,
	`status` text NOT NULL,
	`held_from` text,
	`points_target` integer NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	CONSTRAINT "projects_type" CHECK(type in ('camp', 'event', 'conference', 'other')),
	CONSTRAINT "projects_status" CHECK(status in ('planned', 'in_progress', 'on_hold', 'cancelled', 'finished')),
	CONSTRAINT "projects_held_from" CHECK((status = 'on_hold') = (held_from is not null)),
	CONSTRAINT "projects_target" CHECK(points_target >= 0)
);
--> statement-breakpoint
CREATE TABLE `recent_views` (
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`ref_id` text NOT NULL,
	`viewed_at` text NOT NULL,
	PRIMARY KEY(`user_id`, `kind`, `ref_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "recent_views_kind" CHECK(kind in ('task', 'project'))
);
--> statement-breakpoint
CREATE TABLE `sign_in_failures` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text NOT NULL,
	`at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sign_in_failures_username` ON `sign_in_failures` (`username`);--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`due_on` text NOT NULL,
	`points` integer NOT NULL,
	`spots` integer NOT NULL,
	`status` text NOT NULL,
	`backlog_reason` text NOT NULL,
	`position` integer NOT NULL,
	`completed_on` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "tasks_category" CHECK(category in ('general', 'media_design', 'administration')),
	CONSTRAINT "tasks_status" CHECK(status in ('backlog', 'preparation', 'in_progress', 'finished')),
	CONSTRAINT "tasks_backlog_reason" CHECK(backlog_reason in ('none', 'on_hold', 'cancelled')),
	CONSTRAINT "tasks_reason_only_in_backlog" CHECK(status = 'backlog' or backlog_reason = 'none'),
	CONSTRAINT "tasks_completed_iff_finished" CHECK((status = 'finished') = (completed_on is not null)),
	CONSTRAINT "tasks_counts" CHECK(points >= 0 and spots >= 1)
);
--> statement-breakpoint
CREATE INDEX `tasks_project` ON `tasks` (`project_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`nim` text,
	`role` text NOT NULL,
	`position` text NOT NULL,
	`division` text,
	`archived_at` text,
	CONSTRAINT "users_role" CHECK(role in ('admin', 'volunteer')),
	CONSTRAINT "users_position" CHECK(position in ('ketua_tim', 'sekretaris', 'ketua_hospitality', 'ketua_media_design', 'ketua_administration', 'member', 'staff')),
	CONSTRAINT "users_division" CHECK(division is null or division in ('media_design', 'administration')),
	CONSTRAINT "users_volunteer_division" CHECK(role <> 'volunteer' or division is not null)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);