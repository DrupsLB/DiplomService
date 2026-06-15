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
-- Table structure for table `build_categories`
--

DROP TABLE IF EXISTS `build_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `build_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` text,
  `icon` varchar(50) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `build_categories`
--

LOCK TABLES `build_categories` WRITE;
/*!40000 ALTER TABLE `build_categories` DISABLE KEYS */;
INSERT INTO `build_categories` VALUES (1,'gaming','Мощные игровые ПК для любых игр в максимальных настройках','fa-gamepad',1,'2026-04-08 01:17:56'),(2,'office','Надёжные решения для работы с документами и интернетом','fa-briefcase',2,'2026-04-08 01:17:56'),(3,'workstation','Производительные рабочие станции для 3D, монтажа и программирования','fa-laptop-code',3,'2026-04-08 01:17:56');
/*!40000 ALTER TABLE `build_categories` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'GPU','Видеокарты для игр, рендеринга и вычислений','2026-04-08 01:17:07'),(2,'CPU','Центральные процессоры - мозг компьютера','2026-04-08 01:17:07'),(3,'RAM','Оперативная память для временного хранения данных','2026-04-08 01:17:07'),(4,'Power Supply','Блоки питания - источник энергии для системы','2026-04-08 01:17:07'),(5,'Motherboard','Материнские платы - основа системы','2026-04-08 01:17:07'),(6,'Case','Корпуса для размещения компонентов','2026-04-08 01:17:07'),(7,'CPU Cooler','Системы охлаждения процессоров','2026-04-08 01:17:07'),(8,'Storage','Накопители данных (SSD, HDD, NVMe)','2026-04-08 01:17:07');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `components`
--

DROP TABLE IF EXISTS `components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `manufacturer_id` int NOT NULL,
  `category_id` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `release_year` year DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `description` text,
  `power_consumption` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category_id`),
  KEY `idx_manufacturer` (`manufacturer_id`),
  CONSTRAINT `components_ibfk_1` FOREIGN KEY (`manufacturer_id`) REFERENCES `manufacturers` (`id`),
  CONSTRAINT `components_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=81 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `components`
--

LOCK TABLES `components` WRITE;
/*!40000 ALTER TABLE `components` DISABLE KEYS */;
INSERT INTO `components` VALUES (1,'GeForce RTX 4090',1,1,199999.00,2022,'/img/pc/gpu/NVIDIA GeForce RTX 4090.jpg','Флагманская видеокарта NVIDIA',450,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(2,'GeForce RTX 4070 Ti',1,1,89999.00,2023,'/img/pc/gpu/NVIDIA GeForce RTX 4070 Ti.jpg','Высокопроизводительная видеокарта',285,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(3,'GeForce RTX 4060 Ti 16GB',1,1,52999.00,2023,'/img/pc/gpu/NVIDIA GeForce RTX 4060 Ti 16GB.jpg','Видеокарта среднего класса',160,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(4,'ASUS ROG Strix RTX 4080',4,1,149999.00,2022,'/img/pc/gpu/ASUS ROG Strix RTX 4080.jpg','Премиальная видеокарта с улучшенным охлаждением',320,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(5,'MSI Gaming X Trio RTX 4070',5,1,74999.00,2023,'/img/pc/gpu/MSI Gaming X Trio RTX 4070.jpg','Видеокарта MSI с системой охлаждения TRI FROZR 3',200,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(6,'EVGA FTW3 RTX 3090',16,1,129999.00,2020,'/img/pc/gpu/EVGA FTW3 RTX 3090.jpg','Легендарная видеокарта с отличным охлаждением',350,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(7,'Radeon RX 7900 XTX',2,1,109999.00,2022,'/img/pc/gpu/Radeon RX 7900 XTX.jpg','Топовая видеокарта AMD',355,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(8,'Radeon RX 7800 XT',2,1,62999.00,2023,'/img/pc/gpu/Radeon RX 7800 XT.jpg','Оптимальная видеокарта для 1440p',263,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(9,'Radeon RX 7700 XT',2,1,54999.00,2023,'/img/pc/gpu/Radeon RX 7700 XT.jpg','Игровая видеокарта AMD',245,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(10,'Gigabyte Gaming OC RX 7600',6,1,32999.00,2023,'/img/pc/gpu/Gigabyte Gaming OC RX 7600.jpg','Бюджетная игровая видеокарта',165,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(11,'Intel Core i9-14900K',3,2,66999.00,2023,'/img/pc/cpu/Intel Core i9-14900K.jpg','Флагманский процессор Intel 14-го поколения',125,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(12,'Intel Core i7-14700K',3,2,45999.00,2023,'/img/pc/cpu/Intel Core i7-14700K.jpg','Высокопроизводительный процессор для игр и работы',125,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(13,'Intel Core i5-14600K',3,2,34999.00,2023,'/img/pc/cpu/Intel Core i5-14600K.jpg','Оптимальный процессор для игр среднего уровня',125,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(14,'Intel Core i9-13900K',3,2,62999.00,2022,'/img/pc/cpu/Intel Core i9-13900K.jpg','Флагман 13-го поколения Intel',125,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(15,'Intel Core i7-13700K',3,2,45999.00,2022,'/img/pc/cpu/Intel Core i7-13700K.jpg','Мощный процессор для игр и потоковой передачи',125,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(16,'AMD Ryzen 9 7950X',2,2,74999.00,2022,'/img/pc/cpu/AMD Ryzen 9 7950X.jpg','Топовый процессор AMD на архитектуре Zen 4',170,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(17,'AMD Ryzen 7 7800X3D',2,2,47999.00,2023,'/img/pc/cpu/AMD Ryzen 7 7800X3D.jpg','Игровой процессор с технологией 3D V-Cache',120,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(18,'AMD Ryzen 5 7600X',2,2,31999.00,2022,'/img/pc/cpu/AMD Ryzen 5 7600X.jpg','Бюджетный игровой процессор AM5',105,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(19,'AMD Ryzen 9 7900X',2,2,57999.00,2022,'/img/pc/cpu/AMD Ryzen 9 7900X.jpg','12-ядерный процессор для профессиональных задач',170,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(20,'AMD Ryzen 5 5600X',2,2,21999.00,2020,'/img/pc/cpu/AMD Ryzen 5 5600X.jpg','Популярный игровой процессор на AM4',65,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(21,'ASUS ROG Strix Z790-E Gaming',4,5,54999.00,2022,'/img/pc/mb/ASUS ROG Strix Z790-E Gaming.jpg','Флагманская плата для процессоров Intel',50,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(22,'ASUS TUF Gaming B760-PLUS WiFi',4,5,21999.00,2023,'/img/pc/mb/ASUS TUF Gaming B760-PLUS WiFi.jpg','Надежная плата для игровых сборок Intel',48,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(23,'Gigabyte Z690 AORUS Ultra',6,5,37999.00,2021,'/img/pc/mb/Gigabyte Z690 AORUS Ultra.jpg','Высококлассная плата для разгона Intel',52,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(24,'MSI PRO Z790-P WiFi',5,5,25999.00,2022,'/img/pc/mb/MSI PRO Z790-P WiFi.jpg','Бюджетная плата Z790 с WiFi',47,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(25,'ASRock B660M Pro RS',17,5,13999.00,2021,'/img/pc/mb/ASRock B660M Pro RS.jpg','Недорогая плата для процессоров Intel',38,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(26,'MSI MPG X670E Carbon WiFi',5,5,49999.00,2022,'/img/pc/mb/MSI MPG X670E Carbon WiFi.jpg','Премиальная плата для процессоров AMD Ryzen 7000',55,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(27,'Gigabyte B650 AORUS Elite AX',6,5,26999.00,2022,'/img/pc/mb/Gigabyte B650 AORUS Elite AX.jpg','Оптимальная плата AM5 с WiFi 6E',45,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(28,'ASUS ROG Strix X670E-F Gaming',4,5,51999.00,2022,'/img/pc/mb/ASUS ROG Strix X670E-F Gaming.jpg','Игровая плата с поддержкой PCI-E 5.0',56,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(29,'ASRock B550M Steel Legend',17,5,14999.00,2020,'/img/pc/mb/ASRock B550M Steel Legend.jpg','Популярная micro-ATX плата для AM4',40,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(30,'MSI MAG B550 TOMAHAWK',5,5,19999.00,2020,'/img/pc/mb/MSI MAG B550 TOMAHAWK.jpg','Игровая плата с отличным охлаждением VRM',42,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(31,'Corsair Vengeance RGB 32GB DDR5-6000',7,3,13999.00,2022,'/img/pc/ram/Corsair Vengeance RGB 32GB DDR5-6000.jpg','RGB память с низкими таймингами',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(32,'G.Skill Trident Z5 RGB 64GB DDR5-6400',28,3,27999.00,2022,'/img/pc/ram/G.Skill Trident Z5 RGB 64GB DDR5-6400.jpg','Высокочастотная RGB память',6,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(33,'Kingston Fury Beast 16GB DDR4-3200',8,3,6999.00,2020,'/img/pc/ram/Kingston Fury Beast 16GB DDR4-3200.jpg','Надежная память без подсветки',4,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(34,'TeamGroup T-Force Delta RGB 32GB DDR4-3600',18,3,9999.00,2021,'/img/pc/ram/TeamGroup T-Force Delta RGB 32GB DDR4-3600.jpg','RGB память с хорошим разгонным потенциалом',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(35,'Crucial Pro 32GB DDR5-5600',19,3,10999.00,2023,'/img/pc/ram/Crucial Pro 32GB DDR5-5600.jpg','Бюджетная память DDR5',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(36,'Patriot Viper Steel 64GB DDR4-3200',20,3,16999.00,2021,'/img/pc/ram/Patriot Viper Steel 64GB DDR4-3200.jpg','Объемная память для рабочих станций',6,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(37,'Corsair Dominator Platinum 64GB DDR5-6600',7,3,33999.00,2023,'/img/pc/ram/Corsair Dominator Platinum 64GB DDR5-6600.jpg','Премиальная высокочастотная память',7,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(38,'G.Skill Ripjaws V 16GB DDR4-3200',28,3,5499.00,2019,'/img/pc/ram/G.Skill Ripjaws V 16GB DDR4-3200.jpg','Бюджетная игровая память',4,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(39,'Kingston Fury Renegade 32GB DDR5-6000',8,3,12999.00,2023,'/img/pc/ram/Kingston Fury Renegade 32GB DDR5-6000.jpg','Высокочастотная память с низкими таймингами',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(40,'TeamGroup Xtreem ARGB 16GB DDR4-3600',18,3,7999.00,2022,'/img/pc/ram/TeamGroup Xtreem ARGB 16GB DDR4-3600.jpg','RGB память с разгонным потенциалом',4,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(41,'Corsair RM850x 850W',7,4,14999.00,2022,'/img/pc/psu/Corsair RM850x 850W.jpg','Надежный блок питания 80 PLUS Gold',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(42,'Seasonic Prime TX-1000 1000W',11,4,28999.00,2021,'/img/pc/psu/Seasonic Prime TX-1000 1000W.jpg','Премиальный блок питания 80 PLUS Titanium',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(43,'be quiet! Dark Power 13 850W',15,4,22999.00,2023,'/img/pc/psu/be quiet! Dark Power 13 850W.jpg','Тихий и эффективный блок питания',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(44,'EVGA SuperNOVA 750 G6 750W',16,4,12999.00,2021,'/img/pc/psu/EVGA SuperNOVA 750 G6 750W.jpg','Качественный блок питания с полной модульностью',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(45,'ASUS ROG Thor 1200W',4,4,38999.00,2022,'/img/pc/psu/ASUS ROG Thor 1200W.jpg','Игровой блок питания с OLED дисплеем',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(46,'Cooler Master V850 Gold 850W',13,4,13999.00,2020,'/img/pc/psu/Cooler Master V850 Gold 850W.jpg','Блок питания с хорошим соотношением цена/качество',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(47,'NZXT C850 850W',22,4,16999.00,2021,'/img/pc/psu/NZXT C850 850W.jpg','Стильный блок питания для игровых сборок',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(48,'Thermaltake Toughpower GF3 1000W',21,4,19999.00,2022,'/img/pc/psu/Thermaltake Toughpower GF3 1000W.jpg','Блок питания с поддержкой PCI-E 5.0',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(49,'Fractal Design Ion+ 860P 860W',14,4,17999.00,2021,'/img/pc/psu/Fractal Design Ion+ 860P 860W.jpg','Блок питания 80 PLUS Platinum',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(50,'Gigabyte UD850GM 850W',6,4,11999.00,2021,'/img/pc/psu/Gigabyte UD850GM 850W.jpg','Бюджетный блок питания',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(51,'Fractal Design North',14,6,16999.00,2022,'/img/pc/case/Fractal Design North.jpg','Стильный корпус с деревянными элементами',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(52,'Lian Li O11 Dynamic EVO',23,6,18999.00,2022,'/img/pc/case/Lian Li O11 Dynamic EVO.jpg','Популярный корпус для водяного охлаждения',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(53,'NZXT H9 Flow',22,6,17999.00,2023,'/img/pc/case/NZXT H9 Flow.jpg','Корпус с панорамным стеклом и хорошей вентиляцией',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(54,'Corsair 4000D Airflow',7,6,11999.00,2020,'/img/pc/case/Corsair 4000D Airflow.jpg','Корпус с отличной циркуляцией воздуха',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(55,'be quiet! Silent Base 802',15,6,19999.00,2021,'/img/pc/case/be quiet! Silent Base 802.jpg','Тихий корпус с модульной конструкцией',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(56,'Cooler Master MasterBox TD500',13,6,13999.00,2019,'/img/pc/case/Cooler Master MasterBox TD500.jpg','Игровой корпус с RGB подсветкой',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(57,'Phanteks Eclipse P500A',24,6,15999.00,2020,'/img/pc/case/Phanteks Eclipse P500A.jpg','Корпус с сетчатым фасадом для максимального воздушного потока',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(58,'Fractal Design Meshify 2',14,6,18999.00,2021,'/img/pc/case/Fractal Design Meshify 2.jpg','Корпус с улучшенной системой фильтрации',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(59,'Thermaltake Tower 500',21,6,21999.00,2022,'/img/pc/case/Thermaltake Tower 500.jpg','Необычный корпус кубической формы',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(60,'ASUS TUF Gaming GT501',4,6,17999.00,2019,'/img/pc/case/ASUS TUF Gaming GT501.jpg','Прочный игровой корпус с ручкой для переноски',NULL,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(61,'Noctua NH-D15',12,7,12999.00,2014,'/img/pc/cooler/Noctua NH-D15.jpg','Лучший воздушный кулер на рынке',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(62,'be quiet! Dark Rock Pro 4',15,7,9999.00,2018,'/img/pc/cooler/be quiet! Dark Rock Pro 4.jpg','Тихий и эффективный воздушный кулер',4,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(63,'Corsair iCUE H150i Elite',7,7,22999.00,2022,'/img/pc/cooler/Corsair iCUE H150i Elite.jpg','Премиальная СЖО 360mm с RGB',15,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(64,'ARCTIC Liquid Freezer II 360',26,7,14999.00,2020,'/img/pc/cooler/ARCTIC Liquid Freezer II 360.jpg','Лучшая СЖО по соотношению цена/качество',12,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(65,'Deepcool AK620',25,7,7999.00,2022,'/img/pc/cooler/Deepcool AK620.jpg','Отличный бюджетный воздушный кулер',3,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(66,'Cooler Master Hyper 212',13,7,4999.00,2009,'/img/pc/cooler/Cooler Master Hyper 212.jpg','Культовый бюджетный кулер',2,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(67,'NZXT Kraken Z73',22,7,31999.00,2020,'/img/pc/cooler/NZXT Kraken Z73.jpg','СЖО с LCD дисплеем для отображения температуры',18,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(68,'Thermaltake TH360',21,7,18999.00,2021,'/img/pc/cooler/Thermaltake TH360.jpg','СЖО с RGB подсветкой',14,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(69,'Noctua NH-U12A',12,7,13999.00,2019,'/img/pc/cooler/Noctua NH-U12A.jpg','Компактный и эффективный кулер',4,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(70,'be quiet! Pure Rock 2',15,7,5499.00,2020,'/img/pc/cooler/be quiet! Pure Rock 2.jpg','Бюджетный кулер с хорошим охлаждением',3,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(71,'Samsung 980 Pro 2TB NVMe',9,8,16999.00,2020,'/img/pc/storage/Samsung 980 Pro 2TB NVMe.jpg','Быстрый NVMe SSD для игр и профессиональных задач',8,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(72,'Western Digital Black SN850X 2TB',10,8,15999.00,2022,'/img/pc/storage/Western Digital Black SN850X 2TB.jpg','Высокоскоростной SSD для геймеров',7,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(73,'Crucial P5 Plus 1TB NVMe',19,8,8999.00,2021,'/img/pc/storage/Crucial P5 Plus 1TB NVMe.jpg','Отличный SSD по соотношению цена/производительность',6,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(74,'Seagate FireCuda 530 4TB',11,8,38999.00,2021,'/img/pc/storage/Seagate FireCuda 530 4TB.jpg','Мощный SSD для требовательных пользователей',9,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(75,'Kingston KC3000 2TB NVMe',8,8,17999.00,2022,'/img/pc/storage/Kingston KC3000 2TB NVMe.jpg','Высокоскоростной SSD с хорошей надежностью',7,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(76,'Samsung 870 EVO 4TB SATA',9,8,33999.00,2020,'/img/pc/storage/Samsung 870 EVO 4TB SATA.jpg','Надежный SATA SSD большого объема',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(77,'Western Digital Blue SN570 1TB NVMe',10,8,6999.00,2021,'/img/pc/storage/Western Digital Blue SN570 1TB NVMe.jpg','Бюджетный NVMe SSD для повседневного использования',5,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(78,'TeamGroup Cardea A440 2TB NVMe',18,8,13999.00,2022,'/img/pc/storage/TeamGroup Cardea A440 2TB NVMe.jpg','Быстрый SSD с хорошим охлаждением',7,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(79,'Sabrent Rocket 4 Plus 1TB NVMe',29,8,9999.00,2020,'/img/pc/storage/Sabrent Rocket 4 Plus 1TB NVMe.jpg','Высокопроизводительный SSD для энтузиастов',6,'2026-04-08 01:17:07','2026-04-08 01:17:07'),(80,'Crucial MX500 2TB SATA',19,8,14999.00,2018,'/img/pc/storage/Crucial MX500 2TB SATA.jpg','Надежный SATA SSD для хранения данных',4,'2026-04-08 01:17:07','2026-04-08 01:17:07');
/*!40000 ALTER TABLE `components` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `configuration_components`
--

DROP TABLE IF EXISTS `configuration_components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `configuration_components` (
  `configuration_id` int NOT NULL,
  `component_id` int NOT NULL,
  `category_id` int NOT NULL,
  `quantity` int DEFAULT '1',
  PRIMARY KEY (`configuration_id`,`component_id`),
  KEY `component_id` (`component_id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `configuration_components_ibfk_1` FOREIGN KEY (`configuration_id`) REFERENCES `configurations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `configuration_components_ibfk_2` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`),
  CONSTRAINT `configuration_components_ibfk_3` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `configuration_components`
--

LOCK TABLES `configuration_components` WRITE;
/*!40000 ALTER TABLE `configuration_components` DISABLE KEYS */;
/*!40000 ALTER TABLE `configuration_components` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `configurations`
--

DROP TABLE IF EXISTS `configurations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `configurations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `total_price` decimal(10,2) DEFAULT NULL,
  `total_power` int DEFAULT NULL,
  `performance_score` decimal(5,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `configurations`
--

LOCK TABLES `configurations` WRITE;
/*!40000 ALTER TABLE `configurations` DISABLE KEYS */;
/*!40000 ALTER TABLE `configurations` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Table structure for table `cpus`
--

DROP TABLE IF EXISTS `cpus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cpus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `socket` varchar(50) NOT NULL,
  `cores` int NOT NULL,
  `threads` int NOT NULL,
  `base_clock` decimal(4,2) NOT NULL,
  `boost_clock` decimal(4,2) DEFAULT NULL,
  `cache_size` int DEFAULT NULL,
  `tdp` int NOT NULL,
  `lithography` int DEFAULT NULL,
  `has_integrated_gpu` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `cpus_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cpus`
--

LOCK TABLES `cpus` WRITE;
/*!40000 ALTER TABLE `cpus` DISABLE KEYS */;
INSERT INTO `cpus` VALUES (1,11,'LGA1700',24,32,3.20,6.00,36,125,10,1),(2,12,'LGA1700',20,28,3.40,5.60,33,125,10,1),(3,13,'LGA1700',14,20,3.50,5.30,24,125,10,1),(4,14,'LGA1700',24,32,3.00,5.80,36,125,10,1),(5,15,'LGA1700',16,24,3.40,5.40,30,125,10,1),(6,16,'AM5',16,32,4.50,5.70,80,170,5,1),(7,17,'AM5',8,16,4.20,5.00,104,120,5,1),(8,18,'AM5',6,12,4.70,5.30,38,105,5,1),(9,19,'AM5',12,24,4.70,5.60,76,170,5,1),(10,20,'AM4',6,12,3.70,4.60,35,65,7,0);
/*!40000 ALTER TABLE `cpus` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Table structure for table `prebuilt_configurations`
--

DROP TABLE IF EXISTS `prebuilt_configurations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prebuilt_configurations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `total_power` int DEFAULT NULL,
  `difficulty` varchar(20) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `featured` tinyint(1) DEFAULT '0',
  `views` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category_id`),
  KEY `idx_featured` (`featured`),
  CONSTRAINT `prebuilt_configurations_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `build_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prebuilt_configurations`
--

LOCK TABLES `prebuilt_configurations` WRITE;
/*!40000 ALTER TABLE `prebuilt_configurations` DISABLE KEYS */;
INSERT INTO `prebuilt_configurations` VALUES (1,1,'Игровой старт','Отличная сборка для начала знакомства с миром ПК-гейминга. Позволяет комфортно играть в популярные игры в 1080p на средних-высоких настройках.',67999.00,350,'Beginner','/img/prebuilt/gaming-budget.jpg',1,0,'2026-04-08 01:17:56','2026-04-08 01:17:56'),(2,1,'Игровой оптимал','Сбалансированная сборка для игр в 1440p на высоких настройках. Отличный выбор для большинства современных игр.',114999.00,550,'Intermediate','/img/prebuilt/gaming-mid.jpg',1,2,'2026-04-08 01:17:56','2026-04-08 01:23:17'),(3,1,'Игровой флагман','Максимальная производительность для 4K-гейминга и VR. Ультра-настройки в любых играх.',229999.00,750,'Advanced','/img/prebuilt/gaming-premium.jpg',1,1,'2026-04-08 01:17:56','2026-04-08 01:23:00'),(4,2,'Офисный минимум','Компактная и энергоэффективная сборка для работы с документами, почтой и интернетом.',25999.00,150,'Beginner','/img/prebuilt/office-basic.jpg',1,1,'2026-04-08 01:17:56','2026-04-08 01:23:02'),(5,2,'Офисный стандарт','Универсальная сборка для многозадачной работы, видеоконференций и офисных приложений.',45999.00,220,'Intermediate','/img/prebuilt/office-standard.jpg',1,1,'2026-04-08 01:17:56','2026-04-08 01:23:05'),(6,2,'Офисный про','Повышенная производительность для тяжёлых офисных задач, работы с большими таблицами и базами данных.',74999.00,300,'Advanced','/img/prebuilt/office-pro.jpg',0,1,'2026-04-08 01:17:56','2026-04-08 01:23:06'),(7,3,'3D моделирование','Сборка для комфортной работы в Blender, 3ds Max, Maya. Хорошая производительность для рендеринга.',144999.00,500,'Intermediate','/img/prebuilt/workstation-3d.jpg',1,0,'2026-04-08 01:17:56','2026-04-08 01:17:56'),(8,3,'Видеомонтаж','Оптимизирована для Premiere Pro, DaVinci Resolve, After Effects. Быстрый экспорт и плавный просмотр.',169999.00,580,'Advanced','/img/prebuilt/workstation-video.jpg',1,0,'2026-04-08 01:17:56','2026-04-08 01:17:56'),(9,3,'Разработка ПО','Для компиляции кода, запуска виртуальных машин, Docker, множества вкладок браузера и IDE.',124999.00,400,'Intermediate','/img/prebuilt/workstation-dev.jpg',0,0,'2026-04-08 01:17:56','2026-04-08 01:17:56');
/*!40000 ALTER TABLE `prebuilt_configurations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rams`
--

DROP TABLE IF EXISTS `rams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rams` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `memory_type` varchar(20) NOT NULL,
  `capacity` int NOT NULL,
  `modules_count` int NOT NULL,
  `module_capacity` int NOT NULL,
  `frequency` int NOT NULL,
  `timings` varchar(50) DEFAULT NULL,
  `voltage` decimal(3,2) DEFAULT NULL,
  `has_rgb` tinyint(1) DEFAULT '0',
  `form_factor` varchar(20) DEFAULT 'DIMM',
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `rams_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rams`
--

LOCK TABLES `rams` WRITE;
/*!40000 ALTER TABLE `rams` DISABLE KEYS */;
INSERT INTO `rams` VALUES (1,31,'DDR5',32,2,16,6000,'CL36-36-36-76',1.35,1,'DIMM'),(2,32,'DDR5',64,2,32,6400,'CL32-38-38-96',1.40,1,'DIMM'),(3,33,'DDR4',16,2,8,3200,'CL16-18-18-38',1.35,0,'DIMM'),(4,34,'DDR4',32,2,16,3600,'CL18-22-22-42',1.35,1,'DIMM'),(5,35,'DDR5',32,2,16,5600,'CL46-45-45-90',1.10,0,'DIMM'),(6,36,'DDR4',64,2,32,3200,'CL16-20-20-40',1.35,0,'DIMM'),(7,37,'DDR5',64,2,32,6600,'CL32-39-39-102',1.40,1,'DIMM'),(8,38,'DDR4',16,2,8,3200,'CL16-18-18-38',1.35,0,'DIMM'),(9,39,'DDR5',32,2,16,6000,'CL32-38-38-96',1.35,0,'DIMM'),(10,40,'DDR4',16,2,8,3600,'CL18-22-22-42',1.35,1,'DIMM');
/*!40000 ALTER TABLE `rams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `storages`
--

DROP TABLE IF EXISTS `storages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `component_id` int NOT NULL,
  `storage_type` varchar(30) NOT NULL,
  `interface` varchar(30) NOT NULL,
  `capacity` int NOT NULL,
  `read_speed` int DEFAULT NULL,
  `write_speed` int DEFAULT NULL,
  `nand_type` varchar(50) DEFAULT NULL,
  `form_factor` varchar(30) DEFAULT NULL,
  `cache_size` int DEFAULT NULL,
  `endurance` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `component_id` (`component_id`),
  CONSTRAINT `storages_ibfk_1` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `storages`
--

LOCK TABLES `storages` WRITE;
/*!40000 ALTER TABLE `storages` DISABLE KEYS */;
INSERT INTO `storages` VALUES (1,71,'SSD','PCI-E 4.0',2000,7000,5000,'TLC','M.2 2280',2048,1200),(2,72,'SSD','PCI-E 4.0',2000,7300,6600,'TLC','M.2 2280',2048,1200),(3,73,'SSD','PCI-E 4.0',1000,6600,5000,'TLC','M.2 2280',1024,600),(4,74,'SSD','PCI-E 4.0',4000,7300,6900,'TLC','M.2 2280',4096,2550),(5,75,'SSD','PCI-E 4.0',2000,7000,6000,'TLC','M.2 2280',2048,1600),(6,76,'SSD','SATA III',4000,560,530,'TLC','2.5\"',4096,2400),(7,77,'SSD','PCI-E 3.0',1000,3500,3000,'TLC','M.2 2280',1024,600),(8,78,'SSD','PCI-E 4.0',2000,7000,5500,'TLC','M.2 2280',2048,1600),(9,79,'SSD','PCI-E 4.0',1000,7100,5500,'TLC','M.2 2280',1024,1800),(10,80,'SSD','SATA III',2000,560,510,'TLC','2.5\"',2048,700);
/*!40000 ALTER TABLE `storages` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-08  4:28:39
