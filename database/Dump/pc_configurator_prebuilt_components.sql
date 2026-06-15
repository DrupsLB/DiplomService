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
-- Table structure for table `prebuilt_components`
--

DROP TABLE IF EXISTS `prebuilt_components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prebuilt_components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prebuilt_id` int NOT NULL,
  `component_id` int NOT NULL,
  `notes` text,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_prebuilt_component` (`prebuilt_id`,`component_id`),
  KEY `component_id` (`component_id`),
  CONSTRAINT `prebuilt_components_ibfk_1` FOREIGN KEY (`prebuilt_id`) REFERENCES `prebuilt_configurations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `prebuilt_components_ibfk_2` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=69 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prebuilt_components`
--

LOCK TABLES `prebuilt_components` WRITE;
/*!40000 ALTER TABLE `prebuilt_components` DISABLE KEYS */;
INSERT INTO `prebuilt_components` VALUES (1,1,20,'AMD Ryzen 5 5600X - отличный бюджетный игровой процессор',1),(2,1,29,'ASRock B550M Steel Legend - надёжная плата с хорошим VRM',2),(3,1,10,'Gigabyte RX 7600 - тянет все игры в 1080p',3),(4,1,38,'G.Skill Ripjaws V 16GB DDR4 - оптимальный объём для игр',4),(5,1,77,'WD Blue SN570 1TB - быстрый и надёжный SSD',5),(6,1,44,'EVGA 750W - запас мощности для апгрейда',6),(7,1,56,'Cooler Master TD500 - хорошая вентиляция',7),(8,1,66,'Cooler Master Hyper 212 - бюджетный кулер',8),(9,2,13,'Intel Core i5-14600K - лучший выбор для игр цена/качество',1),(10,2,22,'ASUS TUF B760-PLUS WiFi - надёжная плата с хорошим охлаждением',2),(11,2,8,'Radeon RX 7800 XT - отличная производительность в 1440p',3),(12,2,31,'Corsair Vengeance 32GB DDR5-6000 - быстрая память с запасом',4),(13,2,72,'WD Black SN850X 2TB - очень быстрый NVMe',5),(14,2,41,'Corsair RM850x - качественный блок питания',6),(15,2,54,'Corsair 4000D Airflow - корпус с отличной вентиляцией',7),(16,2,64,'ARCTIC Liquid Freezer II 360 - отличное охлаждение',8),(17,3,11,'Intel Core i9-14900K - максимум производительности',1),(18,3,21,'ASUS ROG Strix Z790-E - лучшая плата для разгона',2),(19,3,1,'RTX 4090 - абсолютный флагман',3),(20,3,37,'Corsair Dominator 64GB DDR5-6600 - премиальная память',4),(21,3,71,'Samsung 980 Pro 2TB - быстрейший SSD',5),(22,3,45,'ASUS ROG Thor 1200W - мощный блок с OLED',6),(23,3,52,'Lian Li O11 Dynamic EVO - лучший корпус для водянки',7),(24,3,67,'NZXT Kraken Z73 - СЖО с LCD дисплеем',8),(25,4,20,'AMD Ryzen 5 5600X - достаточно для офисных задач',1),(26,4,29,'ASRock B550M Steel Legend - компактная и надёжная',2),(27,4,33,'Kingston 16GB DDR4-3200 - достаточно для офиса',3),(28,4,77,'WD Blue SN570 1TB - быстрый SSD',4),(29,4,44,'EVGA 750W - надёжный блок',5),(30,4,56,'Cooler Master TD500 - компактный корпус',6),(31,4,66,'Cooler Master Hyper 212 - тихий кулер',7),(32,5,18,'AMD Ryzen 5 7600X - современный процессор',1),(33,5,27,'Gigabyte B650 AORUS - хорошая плата AM5',2),(34,5,35,'Crucial Pro 32GB DDR5-5600 - быстрая память',3),(35,5,73,'Crucial P5 Plus 1TB - быстрый NVMe',4),(36,5,41,'Corsair RM850x - качественный блок',5),(37,5,54,'Corsair 4000D Airflow - хорошая вентиляция',6),(38,5,65,'Deepcool AK620 - эффективный кулер',7),(39,6,12,'Intel Core i7-14700K - мощный процессор',1),(40,6,24,'MSI PRO Z790-P WiFi - надёжная плата',2),(41,6,39,'Kingston Fury Renegade 32GB DDR5-6000',3),(42,6,75,'Kingston KC3000 2TB - очень быстрый',4),(43,6,41,'Corsair RM850x',5),(44,6,54,'Corsair 4000D Airflow',6),(45,6,64,'ARCTIC Liquid Freezer II 360',7),(46,7,16,'AMD Ryzen 9 7950X - отличный для рендеринга',1),(47,7,26,'MSI MPG X670E Carbon - премиум плата',2),(48,7,7,'Radeon RX 7900 XTX - мощная видеокарта',3),(49,7,32,'G.Skill Trident Z5 64GB DDR5-6400',4),(50,7,74,'Seagate FireCuda 530 4TB - огромный объём',5),(51,7,42,'Seasonic Prime TX-1000 - титановый блок',6),(52,7,58,'Fractal Design Meshify 2 - отличный корпус',7),(53,7,67,'NZXT Kraken Z73 - СЖО',8),(54,8,11,'Intel Core i9-14900K - быстрый кодировщик',1),(55,8,21,'ASUS ROG Strix Z790-E',2),(56,8,1,'RTX 4090 - ускоряет рендеринг',3),(57,8,37,'Corsair Dominator 64GB DDR5-6600',4),(58,8,71,'Samsung 980 Pro 2TB',5),(59,8,45,'ASUS ROG Thor 1200W',6),(60,8,52,'Lian Li O11 Dynamic EVO',7),(61,8,67,'NZXT Kraken Z73',8),(62,9,16,'AMD Ryzen 9 7950X - много ядер для компиляции',1),(63,9,28,'ASUS ROG Strix X670E-F',2),(64,9,32,'G.Skill Trident Z5 64GB DDR5-6400',3),(65,9,72,'WD Black SN850X 2TB',4),(66,9,42,'Seasonic Prime TX-1000',5),(67,9,58,'Fractal Design Meshify 2',6),(68,9,64,'ARCTIC Liquid Freezer II 360',7);
/*!40000 ALTER TABLE `prebuilt_components` ENABLE KEYS */;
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
