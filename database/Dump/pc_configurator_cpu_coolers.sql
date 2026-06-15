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
-- Table structure for table `cpu_coolers`
--

DROP TABLE IF EXISTS `cpu_coolers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cpu_coolers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `cooler_type` varchar(30) NOT NULL,
  `compatible_sockets` json DEFAULT NULL,
  `heat_pipes` int DEFAULT NULL,
  `base_material` varchar(50) DEFAULT NULL,
  `radiator_material` varchar(50) DEFAULT NULL,
  `fan_connector` varchar(20) DEFAULT NULL,
  `rated_current` decimal(3,2) DEFAULT NULL,
  `min_rpm` int DEFAULT NULL,
  `max_rpm` int DEFAULT NULL,
  `fan_count` int DEFAULT NULL,
  `fan_size` int DEFAULT NULL,
  `noise_level` decimal(4,2) DEFAULT NULL,
  `dimensions` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `cpu_coolers_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cpu_coolers`
--

LOCK TABLES `cpu_coolers` WRITE;
/*!40000 ALTER TABLE `cpu_coolers` DISABLE KEYS */;
INSERT INTO `cpu_coolers` VALUES (1,61,'Air','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',6,'Nickel-plated copper','Aluminum','PWM 4-pin',0.13,300,1500,2,140,24.60,'160x150x161'),(2,62,'Air','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',7,'Copper','Aluminum','PWM 4-pin',0.08,600,1500,2,135,24.30,'163x136x145'),(3,63,'Liquid','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',NULL,'Copper','Aluminum','PWM 4-pin',0.30,400,2400,3,120,30.00,'394x120x27'),(4,64,'Liquid','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',NULL,'Copper','Aluminum','PWM 4-pin',0.22,200,1800,3,120,22.50,'398x120x38'),(5,65,'Air','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',6,'Copper','Aluminum','PWM 4-pin',0.14,500,1850,2,120,28.00,'129x138x160'),(6,66,'Air','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',4,'Copper','Aluminum','PWM 4-pin',0.10,600,2000,1,120,26.00,'120x80x159'),(7,67,'Liquid','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',NULL,'Copper','Aluminum','PWM 4-pin',0.35,500,2200,3,120,36.00,'394x120x27'),(8,68,'Liquid','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',NULL,'Copper','Aluminum','PWM 4-pin',0.25,500,2000,3,120,30.00,'394x120x27'),(9,69,'Air','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',7,'Nickel-plated copper','Aluminum','PWM 4-pin',0.13,300,2000,2,120,22.60,'125x158x158'),(10,70,'Air','[\"LGA1700\", \"AM5\", \"AM4\", \"LGA1200\"]',4,'Copper','Aluminum','PWM 4-pin',0.08,600,1500,1,120,26.80,'123x150x87');
/*!40000 ALTER TABLE `cpu_coolers` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-08  4:29:59
