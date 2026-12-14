-- ============================================================
-- FRIENDS CAFE - MySQL DATABASE SCHEMA
-- ============================================================

CREATE DATABASE IF NOT EXISTS `friends_cafe_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `friends_cafe_db`;

-- 1. Customers Table
CREATE TABLE IF NOT EXISTS `customers` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) DEFAULT '',
  `notes` TEXT DEFAULT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_cust_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Staff Table
CREATE TABLE IF NOT EXISTS `staff` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'Host',
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_staff_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Restaurant Tables Floorplan
CREATE TABLE IF NOT EXISTS `restaurant_tables` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `number` VARCHAR(50) NOT NULL UNIQUE,
  `section` VARCHAR(50) NOT NULL DEFAULT 'Main Dining',
  `capacity` INT NOT NULL DEFAULT 4,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Available',
  `currentReservationId` VARCHAR(50) DEFAULT NULL,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_table_section` (`section`),
  INDEX `idx_table_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Reservations Table
CREATE TABLE IF NOT EXISTS `reservations` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `customerId` VARCHAR(50) DEFAULT NULL,
  `customerName` VARCHAR(100) NOT NULL,
  `customerEmail` VARCHAR(150) DEFAULT '',
  `customerPhone` VARCHAR(50) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `time` VARCHAR(20) NOT NULL,
  `guests` INT NOT NULL DEFAULT 2,
  `seatingPreference` VARCHAR(100) NOT NULL DEFAULT 'Main Dining (Indoor)',
  `specialRequests` TEXT DEFAULT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Confirmed',
  `tableNumber` VARCHAR(50) NOT NULL DEFAULT 'Unassigned',
  `staffNotes` TEXT DEFAULT NULL,
  `preOrderedItems` TEXT DEFAULT NULL,
  `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_res_date` (`date`),
  INDEX `idx_res_status` (`status`),
  INDEX `idx_res_customer` (`customerId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Walk-in Waitlist Table
CREATE TABLE IF NOT EXISTS `waitlist` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `guestName` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `partySize` INT NOT NULL DEFAULT 2,
  `seatingPreference` VARCHAR(100) NOT NULL DEFAULT 'Any Available',
  `estimatedWaitMinutes` INT NOT NULL DEFAULT 15,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Waiting',
  `seatedAtTable` VARCHAR(50) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `addedAt` VARCHAR(20) DEFAULT NULL,
  `timestamp` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_wait_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Menu Items Table
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `category` VARCHAR(50) NOT NULL DEFAULT 'Mains',
  `name` VARCHAR(150) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `description` TEXT DEFAULT NULL,
  `dietary` TEXT DEFAULT NULL,
  `isSpecial` TINYINT(1) NOT NULL DEFAULT 0,
  `calories` VARCHAR(50) DEFAULT NULL,
  INDEX `idx_menu_cat` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

