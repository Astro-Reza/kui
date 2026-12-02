PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_projects` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`type` text NOT NULL,
	`starts_on` text NOT NULL,
	`ends_on` text NOT NULL,
	`status` text NOT NULL,
	`held_from` text,
	`cancelled_at` text,
	`points_target` integer NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	CONSTRAINT "projects_type" CHECK(type in ('camp', 'event', 'conference', 'other')),
	CONSTRAINT "projects_status" CHECK(status in ('planned', 'in_progress', 'on_hold', 'cancelled', 'finished')),
	CONSTRAINT "projects_held_from" CHECK((status = 'on_hold') = (held_from is not null)),
	CONSTRAINT "projects_cancelled_at_iff_cancelled" CHECK((status = 'cancelled') = (cancelled_at is not null)),
	CONSTRAINT "projects_target" CHECK(points_target >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_projects`("id", "title", "type", "starts_on", "ends_on", "status", "held_from", "cancelled_at", "points_target", "created_at", "updated_at") SELECT "id", "title", "type", "starts_on", "ends_on", "status", "held_from", CASE WHEN "status" = 'cancelled' THEN substr("updated_at", 1, 10) END, "points_target", "created_at", "updated_at" FROM `projects`;--> statement-breakpoint
DROP TABLE `projects`;--> statement-breakpoint
ALTER TABLE `__new_projects` RENAME TO `projects`;--> statement-breakpoint
PRAGMA foreign_keys=ON;