/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE IF NOT EXISTS `fabric_roll_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `fabric_roll_db`;

CREATE TABLE IF NOT EXISTS `allocationlog` (
  `id` varchar(191) NOT NULL,
  `styleName` varchar(191) NOT NULL,
  `rollIdUsed` varchar(191) NOT NULL,
  `lengthConsumed` double NOT NULL,
  `balanceLength` double NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `categorizedroll` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ruleId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rollId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `CategorizedRoll_ruleId_rollId_key` (`ruleId`,`rollId`),
  KEY `CategorizedRoll_ruleId_idx` (`ruleId`),
  KEY `CategorizedRoll_rollId_idx` (`rollId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `roll` (
  `id` varchar(191) NOT NULL,
  `styleId` varchar(191) NOT NULL,
  `rollId` varchar(191) NOT NULL,
  `fabricWidth` double NOT NULL,
  `widthShrinkage` double NOT NULL,
  `length` double NOT NULL,
  `location` varchar(191) NOT NULL,
  `isBalance` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `Roll_rollId_key` (`rollId`),
  KEY `Roll_styleId_idx` (`styleId`),
  CONSTRAINT `Roll_styleId_fkey` FOREIGN KEY (`styleId`) REFERENCES `style` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `rule` (
  `id` varchar(191) NOT NULL,
  `styleId` varchar(191) NOT NULL,
  `widthToleranceMin` double NOT NULL,
  `widthToleranceMax` double NOT NULL,
  `shrinkageToleranceMin` double NOT NULL,
  `shrinkageToleranceMax` double NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Rule_styleId_idx` (`styleId`),
  CONSTRAINT `Rule_styleId_fkey` FOREIGN KEY (`styleId`) REFERENCES `style` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `style` (
  `id` varchar(191) NOT NULL,
  `name` varchar(191) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Style_name_key` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `user` (
  `id` varchar(191) NOT NULL,
  `username` varchar(191) NOT NULL,
  `password` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_username_key` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
