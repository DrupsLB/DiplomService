-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: pc_configurator
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `manufacturers`
--

DROP TABLE IF EXISTS `manufacturers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `manufacturers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `country` varchar(50) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `manufacturers`
--

LOCK TABLES `manufacturers` WRITE;
/*!40000 ALTER TABLE `manufacturers` DISABLE KEYS */;
INSERT INTO `manufacturers` VALUES (1,'NVIDIA','USA','https://www.nvidia.com','2026-04-08 01:17:07'),(2,'AMD','USA','https://www.amd.com','2026-04-08 01:17:07'),(3,'Intel','USA','https://www.intel.com','2026-04-08 01:17:07'),(4,'ASUS','Taiwan','https://www.asus.com','2026-04-08 01:17:07'),(5,'MSI','Taiwan','https://www.msi.com','2026-04-08 01:17:07'),(6,'Gigabyte','Taiwan','https://www.gigabyte.com','2026-04-08 01:17:07'),(7,'Corsair','USA','https://www.corsair.com','2026-04-08 01:17:07'),(8,'Kingston','USA','https://www.kingston.com','2026-04-08 01:17:07'),(9,'Samsung','South Korea','https://www.samsung.com','2026-04-08 01:17:07'),(10,'Western Digital','USA','https://www.westerndigital.com','2026-04-08 01:17:07'),(11,'Seagate','USA','https://www.seagate.com','2026-04-08 01:17:07'),(12,'Noctua','Austria','https://noctua.at','2026-04-08 01:17:07'),(13,'Cooler Master','Taiwan','https://www.coolermaster.com','2026-04-08 01:17:07'),(14,'Fractal Design','Sweden','https://www.fractal-design.com','2026-04-08 01:17:07'),(15,'be quiet!','Germany','https://www.bequiet.com','2026-04-08 01:17:07'),(16,'EVGA','USA','https://www.evga.com','2026-04-08 01:17:07'),(17,'ASRock','Taiwan','https://www.asrock.com','2026-04-08 01:17:07'),(18,'Team Group','Taiwan','https://www.teamgroup.com','2026-04-08 01:17:07'),(19,'Crucial','USA','https://www.crucial.com','2026-04-08 01:17:07'),(20,'Patriot','USA','https://www.patriotmemory.com','2026-04-08 01:17:07'),(21,'Thermaltake','Taiwan','https://www.thermaltake.com','2026-04-08 01:17:07'),(22,'NZXT','USA','https://nzxt.com','2026-04-08 01:17:07'),(23,'Lian Li','Taiwan','https://lian-li.com','2026-04-08 01:17:07'),(24,'Phanteks','Netherlands','https://www.phanteks.com','2026-04-08 01:17:07'),(25,'Deepcool','China','https://www.deepcool.com','2026-04-08 01:17:07'),(26,'ARCTIC','Germany','https://www.arctic.de','2026-04-08 01:17:07'),(27,'Silicon Power','Taiwan','https://www.silicon-power.com','2026-04-08 01:17:07'),(28,'G.Skill','Taiwan','https://www.gskill.com','2026-04-08 01:17:07'),(29,'Sabrent','USA','https://sabrent.com','2026-04-08 01:17:07');
/*!40000 ALTER TABLE `manufacturers` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-08  4:30:00
