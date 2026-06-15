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
-- Table structure for table `motherboards`
--

DROP TABLE IF EXISTS `motherboards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `motherboards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `socket` varchar(50) NOT NULL,
  `form_factor` varchar(30) NOT NULL,
  `chipset` varchar(50) DEFAULT NULL,
  `memory_slots` int NOT NULL,
  `memory_type` varchar(20) NOT NULL,
  `max_memory` int NOT NULL,
  `max_memory_frequency` int DEFAULT NULL,
  `pcie_version` varchar(20) DEFAULT NULL,
  `pcie_slots_count` int DEFAULT NULL,
  `m2_slots_count` int DEFAULT NULL,
  `sata_ports_count` int DEFAULT NULL,
  `rear_io` json DEFAULT NULL,
  `audio_codec` varchar(50) DEFAULT NULL,
  `lan_speed` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `motherboards_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `motherboards`
--

LOCK TABLES `motherboards` WRITE;
/*!40000 ALTER TABLE `motherboards` DISABLE KEYS */;
INSERT INTO `motherboards` VALUES (1,21,'LGA1700','ATX','Z790',4,'DDR5',128,7800,'PCI-E 5.0',3,5,6,'{\"HDMI\": 1, \"USB-C\": 2, \"2.5GbE\": 1, \"WiFi 6E\": 1, \"DisplayPort\": 1, \"USB 3.2 Gen2\": 4}','ALC4080','2.5GbE'),(2,22,'LGA1700','ATX','B760',4,'DDR5',128,7200,'PCI-E 4.0',2,3,4,'{\"USB-C\": 1, \"2.5GbE\": 1, \"WiFi 6\": 1, \"USB 3.2\": 6}','ALC897','2.5GbE'),(3,23,'LGA1700','ATX','Z690',4,'DDR5',128,6400,'PCI-E 5.0',3,4,6,'{\"10GbE\": 1, \"USB-C\": 2, \"USB 3.2\": 8, \"WiFi 6E\": 1}','ALC4080','10GbE'),(4,24,'LGA1700','ATX','Z790',4,'DDR5',128,7200,'PCI-E 5.0',2,3,6,'{\"USB-C\": 1, \"2.5GbE\": 1, \"USB 3.2\": 6}','ALC897','2.5GbE'),(5,25,'LGA1700','Micro-ATX','B660',4,'DDR4',128,5000,'PCI-E 4.0',2,2,4,'{\"2.5GbE\": 1, \"USB 3.2\": 4}','ALC897','2.5GbE'),(6,26,'AM5','ATX','X670E',4,'DDR5',128,6400,'PCI-E 5.0',3,4,8,'{\"USB4\": 2, \"2.5GbE\": 1, \"USB 3.2\": 8, \"WiFi 6E\": 1}','ALC4080','2.5GbE'),(7,27,'AM5','ATX','B650',4,'DDR5',128,6600,'PCI-E 4.0',2,3,4,'{\"USB-C\": 1, \"2.5GbE\": 1, \"USB 3.2\": 6}','ALC1220','2.5GbE'),(8,28,'AM5','ATX','X670E',4,'DDR5',128,6400,'PCI-E 5.0',3,4,8,'{\"USB4\": 2, \"2.5GbE\": 1, \"USB 3.2\": 10, \"WiFi 6E\": 1}','ALC4080','2.5GbE'),(9,29,'AM4','Micro-ATX','B550',4,'DDR4',128,4733,'PCI-E 4.0',2,2,6,'{\"2.5GbE\": 1, \"USB 3.2\": 4}','ALC1200','2.5GbE'),(10,30,'AM4','ATX','B550',4,'DDR4',128,4400,'PCI-E 4.0',2,2,6,'{\"2.5GbE\": 1, \"USB 3.2\": 6}','ALC1200','2.5GbE');
/*!40000 ALTER TABLE `motherboards` ENABLE KEYS */;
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
