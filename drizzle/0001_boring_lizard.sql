CREATE TABLE `member_vaults` (
	`owner` text PRIMARY KEY NOT NULL,
	`rev` integer NOT NULL,
	`payload` blob NOT NULL,
	`updated` text NOT NULL
);
