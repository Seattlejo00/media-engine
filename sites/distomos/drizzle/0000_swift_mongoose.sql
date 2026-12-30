CREATE TABLE `daily_analytics` (
	`day` text NOT NULL,
	`page` text NOT NULL,
	`event` text NOT NULL,
	`count` integer DEFAULT 1 NOT NULL,
	PRIMARY KEY(`day`, `page`, `event`)
);
