CREATE TABLE `daily_price_job` (
	`slot` integer PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`attempted` integer NOT NULL,
	`status` text NOT NULL
);
