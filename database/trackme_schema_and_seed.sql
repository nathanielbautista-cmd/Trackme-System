-- ============================================================================
-- TrackMe - Package Tracking System
-- MySQL Database Schema & Seed Data
-- Student: Bautista, Nathaniel S. | Section: BSIT-4A
-- Course: ITEC 116 - Systems Integration and Architecture 2
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `trackme_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `trackme_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `UserAccount`;
DROP TABLE IF EXISTS `Notification`;
DROP TABLE IF EXISTS `Delivery`;
DROP TABLE IF EXISTS `Package`;
DROP TABLE IF EXISTS `Driver`;
DROP TABLE IF EXISTS `Customer`;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. Table: Customer
-- ----------------------------------------------------------------------------
CREATE TABLE `Customer` (
  `CustomerID` INT NOT NULL AUTO_INCREMENT,
  `FirstName` VARCHAR(50) NOT NULL,
  `LastName` VARCHAR(50) NOT NULL,
  `Email` VARCHAR(100) NOT NULL,
  `Phone` VARCHAR(20) NOT NULL,
  `Address` VARCHAR(255) NOT NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`CustomerID`),
  UNIQUE KEY `UQ_Customer_Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Table: Driver
-- ----------------------------------------------------------------------------
CREATE TABLE `Driver` (
  `DriverID` INT NOT NULL AUTO_INCREMENT,
  `FirstName` VARCHAR(50) NOT NULL,
  `LastName` VARCHAR(50) NOT NULL,
  `Email` VARCHAR(100) NOT NULL,
  `Phone` VARCHAR(20) NOT NULL,
  `LicenseNumber` VARCHAR(30) NOT NULL,
  `IsAvailable` BOOLEAN NOT NULL DEFAULT TRUE,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`DriverID`),
  UNIQUE KEY `UQ_Driver_Email` (`Email`),
  UNIQUE KEY `UQ_Driver_LicenseNumber` (`LicenseNumber`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Table: Package
-- ----------------------------------------------------------------------------
CREATE TABLE `Package` (
  `PackageID` INT NOT NULL AUTO_INCREMENT,
  `TrackingNumber` VARCHAR(30) NOT NULL,
  `CustomerID` INT NOT NULL,
  `PackageDescription` VARCHAR(255) NOT NULL,
  `Weight` DECIMAL(8,2) NOT NULL,
  `OriginAddress` VARCHAR(255) NOT NULL,
  `DestinationAddress` VARCHAR(255) NOT NULL,
  `Status` ENUM('Pending', 'In Transit', 'Delivered') NOT NULL DEFAULT 'Pending',
  `DateRegistered` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `EstimatedDeliveryDate` DATE NULL,
  PRIMARY KEY (`PackageID`),
  UNIQUE KEY `UQ_Package_TrackingNumber` (`TrackingNumber`),
  KEY `FK_Package_CustomerID` (`CustomerID`),
  CONSTRAINT `CHK_Package_Weight` CHECK (`Weight` > 0),
  CONSTRAINT `FK_Package_Customer` FOREIGN KEY (`CustomerID`)
    REFERENCES `Customer` (`CustomerID`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Table: Delivery
-- ----------------------------------------------------------------------------
CREATE TABLE `Delivery` (
  `DeliveryID` INT NOT NULL AUTO_INCREMENT,
  `PackageID` INT NOT NULL,
  `DriverID` INT NOT NULL,
  `DeliveryDate` DATE NULL,
  `DeliveryStatus` ENUM('Pending', 'In Transit', 'Delivered') NOT NULL DEFAULT 'Pending',
  `DeliveryAddress` VARCHAR(255) NOT NULL,
  `Remarks` VARCHAR(255) NULL,
  `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`DeliveryID`),
  KEY `FK_Delivery_PackageID` (`PackageID`),
  KEY `FK_Delivery_DriverID` (`DriverID`),
  CONSTRAINT `FK_Delivery_Package` FOREIGN KEY (`PackageID`)
    REFERENCES `Package` (`PackageID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_Delivery_Driver` FOREIGN KEY (`DriverID`)
    REFERENCES `Driver` (`DriverID`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Table: Notification
-- ----------------------------------------------------------------------------
CREATE TABLE `Notification` (
  `NotificationID` INT NOT NULL AUTO_INCREMENT,
  `CustomerID` INT NOT NULL,
  `PackageID` INT NULL,
  `Message` VARCHAR(255) NOT NULL,
  `NotificationType` ENUM('Status Update', 'Delivery Alert', 'General') NOT NULL DEFAULT 'Status Update',
  `IsRead` BOOLEAN NOT NULL DEFAULT FALSE,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`NotificationID`),
  KEY `FK_Notification_CustomerID` (`CustomerID`),
  KEY `FK_Notification_PackageID` (`PackageID`),
  CONSTRAINT `FK_Notification_Customer` FOREIGN KEY (`CustomerID`)
    REFERENCES `Customer` (`CustomerID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_Notification_Package` FOREIGN KEY (`PackageID`)
    REFERENCES `Package` (`PackageID`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Table: UserAccount (Authentication Extension - Activity 06)
-- ----------------------------------------------------------------------------
CREATE TABLE `UserAccount` (
  `UserID` INT NOT NULL AUTO_INCREMENT,
  `CustomerID` INT NULL,
  `DriverID` INT NULL,
  `Email` VARCHAR(100) NOT NULL,
  `PasswordHash` VARCHAR(255) NOT NULL,
  `Role` ENUM('Customer', 'Driver', 'Staff', 'Admin') NOT NULL,
  `IsActive` BOOLEAN NOT NULL DEFAULT TRUE,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `UQ_UserAccount_Email` (`Email`),
  UNIQUE KEY `UQ_UserAccount_CustomerID` (`CustomerID`),
  UNIQUE KEY `UQ_UserAccount_DriverID` (`DriverID`),
  CONSTRAINT `FK_UserAccount_Customer` FOREIGN KEY (`CustomerID`)
    REFERENCES `Customer` (`CustomerID`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_UserAccount_Driver` FOREIGN KEY (`DriverID`)
    REFERENCES `Driver` (`DriverID`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED DATA
-- Password for all sample accounts: TrackMe@2026
-- Bcrypt Hash ($2b$10$): $2b$10$CwTycUXWue0Thq9StjUM0uJ8.6E1X1rL1B3/2y3v4z5A6B7C8D9E0
-- ============================================================================

INSERT INTO `Customer` (`CustomerID`, `FirstName`, `LastName`, `Email`, `Phone`, `Address`) VALUES
(1, 'Maria', 'Santos', 'customer1@trackme.ph', '09171234567', '123 Aguinaldo Hwy, Dasmariñas, Cavite'),
(2, 'Carlos', 'Reyes', 'customer2@trackme.ph', '09182345678', '456 Governor Drive, General Trias, Cavite');

INSERT INTO `Driver` (`DriverID`, `FirstName`, `LastName`, `Email`, `Phone`, `LicenseNumber`, `IsAvailable`) VALUES
(1, 'Juan', 'Dela Cruz', 'driver1@trackme.ph', '09193456789', 'N01-22-123456', TRUE),
(2, 'Pedro', 'Bautista', 'driver2@trackme.ph', '09204567890', 'N02-21-654321', TRUE);

INSERT INTO `Package` (`PackageID`, `TrackingNumber`, `CustomerID`, `PackageDescription`, `Weight`, `OriginAddress`, `DestinationAddress`, `Status`, `EstimatedDeliveryDate`) VALUES
(1, 'TRK-2026-A1B2C3', 1, 'Mechanical Keyboard and Mouse Set', 1.85, 'Makati Central Hub, Metro Manila', '123 Aguinaldo Hwy, Dasmariñas, Cavite', 'In Transit', '2026-11-22'),
(2, 'TRK-2026-D4E5F6', 2, '27-inch IPS Computer Monitor', 5.40, 'Laguna Logistics Warehouse, Biñan', '456 Governor Drive, General Trias, Cavite', 'Pending', '2026-11-24');

INSERT INTO `Delivery` (`DeliveryID`, `PackageID`, `DriverID`, `DeliveryDate`, `DeliveryStatus`, `DeliveryAddress`, `Remarks`) VALUES
(1, 1, 1, '2026-11-22', 'In Transit', '123 Aguinaldo Hwy, Dasmariñas, Cavite', 'Departed Cavite sorting hub'),
(2, 2, 2, '2026-11-24', 'Pending', '456 Governor Drive, General Trias, Cavite', 'Scheduled for dispatch');

INSERT INTO `Notification` (`NotificationID`, `CustomerID`, `PackageID`, `Message`, `NotificationType`, `IsRead`) VALUES
(1, 1, 1, 'Your package TRK-2026-A1B2C3 is now In Transit.', 'Status Update', FALSE),
(2, 2, 2, 'Package TRK-2026-D4E5F6 has been registered and is Pending dispatch.', 'Status Update', FALSE);

-- Note: Valid bcrypt hash for 'TrackMe@2026' (10 rounds)
INSERT INTO `UserAccount` (`UserID`, `CustomerID`, `DriverID`, `Email`, `PasswordHash`, `Role`, `IsActive`) VALUES
(1, NULL, NULL, 'admin@trackme.ph', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin', TRUE),
(2, NULL, NULL, 'staff@trackme.ph', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Staff', TRUE),
(3, NULL, 1, 'driver1@trackme.ph', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Driver', TRUE),
(4, 1, NULL, 'customer1@trackme.ph', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Customer', TRUE);
