CREATE TABLE `access_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`facial_device_id` int,
	`door_control_id` int,
	`access_type` enum('granted','denied','manual_override') NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`photoUrl` text,
	`confidence` decimal(5,2),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `access_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `device_configurations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`device_id` int NOT NULL,
	`device_type` enum('facial','video') NOT NULL,
	`config_key` varchar(255) NOT NULL,
	`config_value` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `device_configurations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `door_controls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`facial_device_id` int NOT NULL,
	`relay_id` int,
	`location` varchar(255),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `door_controls_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `facial_devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`brand` enum('controlid','hikvision','intelbras') NOT NULL,
	`model` varchar(255),
	`ipAddress` varchar(45) NOT NULL,
	`port` int DEFAULT 80,
	`username` varchar(255),
	`password` varchar(255),
	`serialNumber` varchar(255),
	`location` varchar(255),
	`isActive` boolean DEFAULT true,
	`lastHealthCheck` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `facial_devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `facial_devices_ipAddress_unique` UNIQUE(`ipAddress`)
);
--> statement-breakpoint
CREATE TABLE `user_biometrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`facial_device_id` int NOT NULL,
	`photoUrl` text,
	`enrollment_status` enum('pending','enrolled','failed') DEFAULT 'pending',
	`enrollment_date` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_biometrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `video_devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('dvr','nvr','ipcamera') NOT NULL,
	`brand` enum('controlid','hikvision','intelbras') NOT NULL,
	`model` varchar(255),
	`ipAddress` varchar(45) NOT NULL,
	`port` int DEFAULT 80,
	`username` varchar(255),
	`password` varchar(255),
	`serialNumber` varchar(255),
	`location` varchar(255),
	`streamUrl` text,
	`channels` int DEFAULT 1,
	`isActive` boolean DEFAULT true,
	`lastHealthCheck` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `video_devices_ipAddress_unique` UNIQUE(`ipAddress`)
);
--> statement-breakpoint
CREATE TABLE `video_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`video_device_id` int NOT NULL,
	`event_type` enum('motion_detection','recording','alarm','manual_unlock') NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`recording_url` text,
	`thumbnail_url` text,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `video_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','operator') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `photoUrl` text;