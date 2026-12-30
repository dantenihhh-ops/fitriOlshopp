CREATE TABLE IF NOT EXISTS `AdminUser` (
  `id` VARCHAR(191) NOT NULL,
  `username` VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `AdminUser_username_key` (`username`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Product` (
  `id` VARCHAR(191) NOT NULL,
  `etalaseNumber` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `price` INT NOT NULL,
  `costPrice` INT NOT NULL DEFAULT 0,
  `size` VARCHAR(191) NULL,
  `weightRange` VARCHAR(191) NULL,
  `heightRange` VARCHAR(191) NULL,
  `brand` VARCHAR(191) NULL,
  `description` TEXT NULL,
  `photos` LONGTEXT NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `Product_code_key` (`code`),
  INDEX `Product_category_idx` (`category`),
  INDEX `Product_etalaseNumber_idx` (`etalaseNumber`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `SaleRecord` (
  `id` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191) NOT NULL,
  `etalaseNumber` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `listedPrice` INT NOT NULL,
  `soldPrice` INT NOT NULL,
  `costPrice` INT NOT NULL,
  `profit` INT NOT NULL,
  `note` TEXT NULL,
  `soldAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `SaleRecord_soldAt_idx` (`soldAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ExpenseRecord` (
  `id` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `amount` INT NOT NULL,
  `date` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `ExpenseRecord_date_idx` (`date`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Testimonial` (
  `id` VARCHAR(191) NOT NULL,
  `label` VARCHAR(191) NOT NULL,
  `imageUrl` LONGTEXT NULL,
  `visible` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `StoreSettings` (
  `id` VARCHAR(191) NOT NULL DEFAULT 'default',
  `whatsapp` VARCHAR(191) NOT NULL DEFAULT '081234567890',
  `address` VARCHAR(191) NOT NULL DEFAULT 'Area Sekitaran Daerah Wono',
  `mapsUrl` TEXT NOT NULL,
  `aboutText` TEXT NOT NULL,
  `jastipText` TEXT NOT NULL,
  `showTestimonials` BOOLEAN NOT NULL DEFAULT true,
  `rating` VARCHAR(191) NOT NULL DEFAULT '5.0 / 5.0',
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
