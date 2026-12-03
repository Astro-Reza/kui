CREATE TABLE `open_tabs` (
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`ref_id` text NOT NULL,
	`opened_at` text NOT NULL,
	`position` integer NOT NULL,
	PRIMARY KEY(`user_id`, `kind`, `ref_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "open_tabs_kind" CHECK(kind in ('task', 'project')),
	CONSTRAINT "open_tabs_position" CHECK(position >= 0)
);
