PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_tasks` (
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
	`cancelled_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "tasks_category" CHECK(category in ('general', 'media_design', 'administration')),
	CONSTRAINT "tasks_status" CHECK(status in ('backlog', 'preparation', 'in_progress', 'finished')),
	CONSTRAINT "tasks_backlog_reason" CHECK(backlog_reason in ('none', 'on_hold', 'cancelled')),
	CONSTRAINT "tasks_reason_only_in_backlog" CHECK(status = 'backlog' or backlog_reason = 'none'),
	CONSTRAINT "tasks_cancelled_at_iff_cancelled" CHECK((backlog_reason = 'cancelled') = (cancelled_at is not null)),
	CONSTRAINT "tasks_completed_iff_finished" CHECK((status = 'finished') = (completed_on is not null)),
	CONSTRAINT "tasks_counts" CHECK(points >= 0 and spots >= 1)
);
--> statement-breakpoint
INSERT INTO `__new_tasks`("id", "project_id", "title", "category", "due_on", "points", "spots", "status", "backlog_reason", "position", "completed_on", "cancelled_at", "created_at", "updated_at") SELECT "id", "project_id", "title", "category", "due_on", "points", "spots", "status", "backlog_reason", "position", "completed_on", CASE WHEN "backlog_reason" = 'cancelled' THEN substr("updated_at", 1, 10) END, "created_at", "updated_at" FROM `tasks`;--> statement-breakpoint
DROP TABLE `tasks`;--> statement-breakpoint
ALTER TABLE `__new_tasks` RENAME TO `tasks`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `tasks_project` ON `tasks` (`project_id`);