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
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-08  4:30:00
