CREATE TABLE `ai_conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopId` int NOT NULL,
	`ai_role` enum('user','assistant','system') NOT NULL,
	`content` text NOT NULL,
	`actionType` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ai_conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`phone` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `expense_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	CONSTRAINT `expense_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `expense_category_shop_name_idx` UNIQUE(`shopId`,`name`)
);
--> statement-breakpoint
CREATE TABLE `inventory_movements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopId` int NOT NULL,
	`productId` int NOT NULL,
	`transactionId` int,
	`movement_type` enum('sale','restock','adjustment') NOT NULL,
	`quantity` int NOT NULL,
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inventory_movements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`sku` varchar(48),
	`sellingPrice` decimal(10,2) NOT NULL,
	`purchaseCost` decimal(10,2) NOT NULL,
	`stock` int NOT NULL DEFAULT 0,
	`lowStockThreshold` int NOT NULL DEFAULT 5,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shops` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`city` varchar(100) NOT NULL,
	`ownerName` varchar(120) NOT NULL,
	`currency` varchar(8) NOT NULL DEFAULT 'INR',
	`isDemo` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shops_id` PRIMARY KEY(`id`),
	CONSTRAINT `shops_name_idx` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `transaction_line_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transactionId` int NOT NULL,
	`productId` int NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` decimal(10,2) NOT NULL,
	`unitCost` decimal(10,2) NOT NULL,
	CONSTRAINT `transaction_line_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shopId` int NOT NULL,
	`customerId` int,
	`type` enum('sale','expense','supplier_payment','credit','repayment','adjustment') NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`category` varchar(100),
	`note` text,
	`source` enum('manual','assistant','demo_seed') NOT NULL DEFAULT 'manual',
	`referenceKey` varchar(120),
	`occurredAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_reference_idx` UNIQUE(`referenceKey`)
);
--> statement-breakpoint
CREATE INDEX `ai_conversations_shop_idx` ON `ai_conversations` (`shopId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `customers_shop_idx` ON `customers` (`shopId`);--> statement-breakpoint
CREATE INDEX `inventory_shop_product_idx` ON `inventory_movements` (`shopId`,`productId`);--> statement-breakpoint
CREATE INDEX `products_shop_idx` ON `products` (`shopId`);--> statement-breakpoint
CREATE INDEX `line_items_transaction_idx` ON `transaction_line_items` (`transactionId`);--> statement-breakpoint
CREATE INDEX `transactions_shop_date_idx` ON `transactions` (`shopId`,`occurredAt`);