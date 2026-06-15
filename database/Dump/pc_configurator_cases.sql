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
-- Table structure for table `cases`
--

DROP TABLE IF EXISTS `cases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cases` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `case_type` varchar(50) DEFAULT NULL,
  `compatible_form_factors` json DEFAULT NULL,
  `fans_included` json DEFAULT NULL,
  `usb_ports` json DEFAULT NULL,
  `color` varchar(50) DEFAULT NULL,
  `length` int DEFAULT NULL,
  `width` int DEFAULT NULL,
  `height` int DEFAULT NULL,
  `weight` decimal(5,2) DEFAULT NULL,
  `max_gpu_length` int DEFAULT NULL,
  `max_cpu_cooler_height` int DEFAULT NULL,
  `drive_bays` json DEFAULT NULL,
  `side_panel` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `cases_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cases`
--

LOCK TABLES `cases` WRITE;
/*!40000 ALTER TABLE `cases` DISABLE KEYS */;
INSERT INTO `cases` VALUES (1,51,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\"]','[{\"size\": 140, \"count\": 2}, {\"size\": 120, \"count\": 1}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black/Walnut',447,215,469,8.20,355,170,'{\"2.5\": 3, \"3.5\": 2}','Tempered Glass'),(2,52,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\", \"E-ATX\"]','[]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black',465,285,459,12.40,442,167,'{\"2.5\": 6, \"3.5\": 4}','Tempered Glass'),(3,53,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\", \"E-ATX\"]','[{\"size\": 120, \"count\": 3}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','White',480,285,460,11.50,435,185,'{\"2.5\": 4, \"3.5\": 2}','Tempered Glass'),(4,54,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\"]','[{\"size\": 120, \"count\": 2}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black',453,230,466,8.30,360,170,'{\"2.5\": 2, \"3.5\": 2}','Tempered Glass'),(5,55,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\", \"E-ATX\"]','[{\"size\": 140, \"count\": 3}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black',539,281,507,14.50,469,190,'{\"2.5\": 9, \"3.5\": 4}','Tempered Glass'),(6,56,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\"]','[{\"size\": 120, \"count\": 3}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','White',480,200,480,8.40,400,165,'{\"2.5\": 4, \"3.5\": 2}','Tempered Glass'),(7,57,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\", \"E-ATX\"]','[]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black',520,245,510,11.20,435,190,'{\"2.5\": 7, \"3.5\": 2}','Tempered Glass'),(8,58,'Mid Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\", \"E-ATX\"]','[{\"size\": 140, \"count\": 3}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black',547,240,474,11.10,440,185,'{\"2.5\": 5, \"3.5\": 6}','Tempered Glass'),(9,59,'Cube','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\"]','[]','{\"top\": {\"USB_C\": 1, \"USB_3_0\": 2}}','White',490,490,490,15.30,400,200,'{\"2.5\": 6, \"3.5\": 4}','Tempered Glass'),(10,60,'Full Tower','[\"ATX\", \"Micro-ATX\", \"Mini-ITX\", \"E-ATX\", \"XL-ATX\"]','[{\"size\": 120, \"count\": 3}]','{\"front\": {\"USB_C\": 1, \"USB_3_0\": 2}}','Black',569,276,584,17.80,420,190,'{\"2.5\": 6, \"3.5\": 4}','Tempered Glass');
/*!40000 ALTER TABLE `cases` ENABLE KEYS */;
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
