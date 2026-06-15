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
-- Table structure for table `power_supplies`
--

DROP TABLE IF EXISTS `power_supplies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `power_supplies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `wattage` int NOT NULL,
  `efficiency_certification` varchar(20) DEFAULT NULL,
  `form_factor` varchar(30) NOT NULL,
  `modularity` varchar(20) DEFAULT NULL,
  `connectors` json DEFAULT NULL,
  `pfc_type` varchar(30) DEFAULT NULL,
  `dimensions` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `power_supplies_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `power_supplies`
--

LOCK TABLES `power_supplies` WRITE;
/*!40000 ALTER TABLE `power_supplies` DISABLE KEYS */;
INSERT INTO `power_supplies` VALUES (1,41,850,'80 PLUS Gold','ATX','Full-modular','{\"SATA\": 12, \"Molex\": 4, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 4}','Active PFC','160x150x86'),(2,42,1000,'80 PLUS Titanium','ATX','Full-modular','{\"SATA\": 16, \"Molex\": 4, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 8}','Active PFC','170x150x86'),(3,43,850,'80 PLUS Titanium','ATX','Full-modular','{\"SATA\": 14, \"Molex\": 6, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 6}','Active PFC','170x150x86'),(4,44,750,'80 PLUS Gold','ATX','Full-modular','{\"SATA\": 9, \"Molex\": 4, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 4}','Active PFC','150x140x86'),(5,45,1200,'80 PLUS Platinum','ATX','Full-modular','{\"SATA\": 12, \"Molex\": 6, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 8}','Active PFC','190x150x86'),(6,46,850,'80 PLUS Gold','ATX','Full-modular','{\"SATA\": 8, \"Molex\": 4, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 4}','Active PFC','160x150x86'),(7,47,850,'80 PLUS Gold','ATX','Full-modular','{\"SATA\": 12, \"Molex\": 4, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 6}','Active PFC','140x150x86'),(8,48,1000,'80 PLUS Gold','ATX','Full-modular','{\"SATA\": 9, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 6, \"PCIe 5.0 12VHPWR\": 1}','Active PFC','150x140x86'),(9,49,860,'80 PLUS Platinum','ATX','Full-modular','{\"SATA\": 10, \"Molex\": 4, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 4}','Active PFC','150x150x86'),(10,50,850,'80 PLUS Gold','ATX','Semi-modular','{\"SATA\": 8, \"Molex\": 3, \"CPU 4+4 pin\": 2, \"PCIe 6+2 pin\": 4}','Active PFC','150x140x86');
/*!40000 ALTER TABLE `power_supplies` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-08  4:29:58
