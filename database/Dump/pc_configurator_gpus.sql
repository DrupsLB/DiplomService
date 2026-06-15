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
-- Table structure for table `gpus`
--

DROP TABLE IF EXISTS `gpus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gpus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `gpu_clock_speed` int NOT NULL,
  `memory_size` int NOT NULL,
  `memory_clock_speed` int NOT NULL,
  `memory_type` varchar(20) DEFAULT NULL,
  `interface` varchar(20) NOT NULL,
  `video_outputs` json DEFAULT NULL,
  `length` int DEFAULT NULL,
  `width` int DEFAULT NULL,
  `thickness` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `gpus_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gpus`
--

LOCK TABLES `gpus` WRITE;
/*!40000 ALTER TABLE `gpus` DISABLE KEYS */;
INSERT INTO `gpus` VALUES (1,1,2235,24576,21000,'GDDR6X','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 1.4a\": 3}',304,137,61),(2,2,2310,12288,21000,'GDDR6X','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 1.4a\": 3}',305,136,60),(3,3,2310,16384,18000,'GDDR6','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 1.4a\": 3}',240,120,40),(4,4,2205,16384,22400,'GDDR6X','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 1.4a\": 3}',357,149,70),(5,5,1920,12288,21000,'GDDR6X','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 1.4a\": 3}',336,140,62),(6,6,1395,24576,19500,'GDDR6X','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 1.4a\": 3}',300,136,58),(7,7,1900,24576,20000,'GDDR6','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 2.1\": 2}',287,135,58),(8,8,2124,16384,19500,'GDDR6','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 2.1\": 3}',267,120,50),(9,9,2276,12288,18000,'GDDR6','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 2.1\": 3}',252,115,45),(10,10,2250,8192,18000,'GDDR6','PCI-E 4.0','{\"HDMI 2.1\": 1, \"DisplayPort 2.1\": 3}',240,120,42);
/*!40000 ALTER TABLE `gpus` ENABLE KEYS */;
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
