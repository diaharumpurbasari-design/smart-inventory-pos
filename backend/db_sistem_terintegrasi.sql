-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: db_sistem_terintegrasi
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `reference_no` varchar(255) DEFAULT NULL,
  `action_type` varchar(255) NOT NULL DEFAULT 'Buat',
  `transaction_type` varchar(255) NOT NULL DEFAULT 'Lainnya',
  `action` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `activity_logs_user_id_foreign` (`user_id`),
  CONSTRAINT `activity_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,1,'SYS-INIT','Buat','Sistem','Inisialisasi Data Awal','Menyiapkan data master, role, barang, mutasi, dan transaksi contoh.','127.0.0.1','2026-12-18 15:54:09','2026-12-18 15:54:09'),(2,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-18 16:27:35','2026-12-18 16:27:35'),(3,1,'INV-20261218233239-796','Buat','Faktur Penjualan','Buat Faktur Penjualan','Memproses transaksi INV-20261218233239-796 senilai Rp 45.500','127.0.0.1','2026-12-18 16:32:39','2026-12-18 16:32:39'),(4,1,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Admin Tes keluar dari sistem','127.0.0.1','2026-12-18 16:33:48','2026-12-18 16:33:48'),(5,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-26 06:48:27','2026-12-26 06:48:27'),(6,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-26 06:52:28','2026-12-26 06:52:28'),(7,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-26 07:08:58','2026-12-26 07:08:58'),(8,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-26 07:24:57','2026-12-26 07:24:57'),(9,1,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Admin Tes keluar dari sistem','127.0.0.1','2026-12-26 07:31:14','2026-12-26 07:31:14'),(10,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-26 07:50:21','2026-12-26 07:50:21'),(11,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Admin Tes masuk ke sistem','127.0.0.1','2026-12-26 07:51:22','2026-12-26 07:51:22'),(12,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-26 08:04:56','2026-12-26 08:04:56'),(13,1,'INV-20261226151013-678','Buat','Faktur Penjualan','Buat Faktur Penjualan','Memproses transaksi INV-20261226151013-678 senilai Rp 45.500','127.0.0.1','2026-12-26 08:10:13','2026-12-26 08:10:13'),(14,1,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Dia Harum keluar dari sistem','127.0.0.1','2026-12-26 08:10:53','2026-12-26 08:10:53'),(15,3,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Najla Amalia masuk ke sistem','127.0.0.1','2026-12-26 08:13:17','2026-12-26 08:13:17'),(16,3,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Najla Amalia keluar dari sistem','127.0.0.1','2026-12-26 08:14:27','2026-12-26 08:14:27'),(17,2,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Ghina Alyana masuk ke sistem','127.0.0.1','2026-12-26 08:14:29','2026-12-26 08:14:29'),(18,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-26 08:15:33','2026-12-26 08:15:33'),(19,2,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Ghina Alyana keluar dari sistem','127.0.0.1','2026-12-26 08:20:54','2026-12-26 08:20:54'),(20,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-26 08:20:57','2026-12-26 08:20:57'),(21,1,'EXP-ITEM','Ekspor','Daftar Barang','Ekspor Daftar Barang','Mengekspor data barang ke CSV','127.0.0.1','2026-12-26 08:22:52','2026-12-26 08:22:52'),(22,1,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Dia Harum keluar dari sistem','127.0.0.1','2026-12-26 08:23:01','2026-12-26 08:23:01'),(23,2,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Ghina Alyana masuk ke sistem','127.0.0.1','2026-12-26 08:23:04','2026-12-26 08:23:04'),(24,2,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Ghina Alyana keluar dari sistem','127.0.0.1','2026-12-26 08:23:22','2026-12-26 08:23:22'),(25,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-26 08:23:26','2026-12-26 08:23:26'),(26,1,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Dia Harum keluar dari sistem','127.0.0.1','2026-12-26 08:29:33','2026-12-26 08:29:33'),(27,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-26 08:29:36','2026-12-26 08:29:36'),(28,1,'AUTH-OUT','Logout','Autentikasi','Logout Autentikasi','User Dia Harum keluar dari sistem','127.0.0.1','2026-12-26 08:33:28','2026-12-26 08:33:28'),(29,3,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Najla Amalia masuk ke sistem','127.0.0.1','2026-12-26 08:40:58','2026-12-26 08:40:58'),(30,2,'ATK-020','Ubah','Barang','Upload foto barang','Mengunggah foto produk Stabilo Kuning.','127.0.0.1','2026-12-30 06:33:14','2026-12-30 06:33:14'),(31,3,'POS-DAY','Buat','Transaksi','Transaksi POS','Memproses transaksi penjualan kasir berhasil.','127.0.0.1','2026-12-30 06:33:14','2026-12-30 06:33:14'),(32,1,'SET-APP','Ubah','Pengaturan','Cek pengaturan toko','Memverifikasi identitas toko dan format struk.','127.0.0.1','2026-12-30 06:33:14','2026-12-30 06:33:14'),(33,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-30 06:34:09','2026-12-30 06:34:09'),(34,2,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Ghina Alyana masuk ke sistem','127.0.0.1','2026-12-30 06:34:11','2026-12-30 06:34:11'),(35,3,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Najla Amalia masuk ke sistem','127.0.0.1','2026-12-30 06:34:13','2026-12-30 06:34:13'),(36,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-30 06:36:23','2026-12-30 06:36:23'),(37,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-30 06:43:59','2026-12-30 06:43:59'),(38,1,'AUTH-IN','Login','Autentikasi','Login Autentikasi','User Dia Harum masuk ke sistem','127.0.0.1','2026-12-30 07:45:28','2026-12-30 07:45:28');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `categories` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Alat Tulis','Peralatan tulis kantor dan sekolah','2026-12-18 15:54:08','2026-12-18 15:54:08'),(2,'Buku & Kertas','Buku tulis, gambar, dan kertas lipat','2026-12-18 15:54:08','2026-12-18 15:54:08'),(3,'Perlengkapan Gambar','Pensil warna, krayon, dan alat ukur','2026-12-18 15:54:08','2026-12-18 15:54:08'),(4,'Aksesoris & Lainnya','Lem, gunting, map, dan perlengkapan pelengkap','2026-12-18 15:54:08','2026-12-18 15:54:08');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `items`
--

DROP TABLE IF EXISTS `items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `items` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) unsigned NOT NULL,
  `supplier_id` bigint(20) unsigned DEFAULT NULL,
  `sku` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `min_stock` int(10) unsigned NOT NULL DEFAULT 5,
  `price` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `items_sku_unique` (`sku`),
  KEY `items_category_id_foreign` (`category_id`),
  KEY `items_supplier_id_foreign` (`supplier_id`),
  CONSTRAINT `items_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  CONSTRAINT `items_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `items`
--

LOCK TABLES `items` WRITE;
/*!40000 ALTER TABLE `items` DISABLE KEYS */;
INSERT INTO `items` VALUES (1,1,1,'ATK-001','Pensil 2B Faber-Castell','items/atk-001.jpg',NULL,18,5,2500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(2,1,1,'ATK-002','Pulpen Hitam Snowman','items/atk-002.jpg',NULL,24,6,3000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(3,1,1,'ATK-003','Penghapus Joyko Kecil','items/atk-003.jpg',NULL,4,5,1000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(4,1,1,'ATK-004','Rautan Pensil Bulat','items/atk-004.jpg',NULL,12,5,1500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(5,1,1,'ATK-005','Penggaris Besi 15cm','items/atk-005.jpg',NULL,3,5,2000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(6,2,2,'ATK-006','Buku Tulis SiDu 38 Lembar','items/atk-006.jpg',NULL,32,8,3500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(7,2,2,'ATK-007','Buku Gambar A4','items/atk-007.jpg',NULL,5,5,4500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(8,2,2,'ATK-008','Sampul Buku Coklat','items/atk-008.jpg',NULL,15,5,1000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(9,2,2,'ATK-009','Sampul Plastik Bening','items/atk-009.jpg',NULL,20,5,1000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(10,2,2,'ATK-010','Kertas Lipat Origami','items/atk-010.jpg',NULL,4,5,3000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(11,1,1,'ATK-011','Correction Tape (Tipe-X)','items/atk-011.jpg',NULL,3,5,5000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(12,1,1,'ATK-012','Spidol Hitam Boardmarker','items/atk-012.jpg',NULL,11,5,6500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(13,4,4,'ATK-013','Lem Kertas Stick','items/atk-013.jpg',NULL,2,5,3500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(14,4,4,'ATK-014','Gunting Kertas Mini','items/atk-014.jpg',NULL,9,5,4500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(15,4,4,'ATK-015','Map Plastik L','items/atk-015.jpg',NULL,25,5,1500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(16,3,3,'ATK-016','Pensil Warna 12 Kayu','items/atk-016.jpg',NULL,6,4,12500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(17,3,3,'ATK-017','Krayon Hexagonal 12 Warna','items/atk-017.jpg',NULL,3,4,14000,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(18,3,3,'ATK-018','Busur Derajat Plastik','items/atk-018.jpg',NULL,14,5,2500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(19,3,3,'ATK-019','Jangka Matematika','items/atk-019.jpg',NULL,7,4,8500,'2026-12-18 15:54:08','2026-12-30 08:48:31'),(20,1,1,'ATK-020','Stabilo Kuning','items/atk-020.jpg',NULL,10,5,4000,'2026-12-18 15:54:08','2026-12-30 08:48:31');
/*!40000 ALTER TABLE `items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_10_31_093429_create_categories_table',1),(5,'2026_10_31_093437_create_items_table',1),(6,'2026_10_31_094630_create_mutations_table',1),(7,'2026_10_31_122633_create_transactions_table',1),(8,'2026_10_31_122640_create_transaction_details_table',1),(9,'2026_10_31_211851_create_permission_tables',1),(10,'2026_10_31_213527_create_activity_logs_table',1),(11,'2026_10_31_222932_create_settings_table',1),(12,'2026_12_18_000001_add_photo_and_min_stock_to_items_table',1),(13,'2026_12_18_000002_add_stock_after_to_mutations_table',1),(14,'2026_12_30_000001_create_suppliers_table',2);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `model_has_permissions`
--

DROP TABLE IF EXISTS `model_has_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `model_has_permissions` (
  `permission_id` bigint(20) unsigned NOT NULL,
  `model_type` varchar(255) NOT NULL,
  `model_id` bigint(20) unsigned NOT NULL,
  PRIMARY KEY (`permission_id`,`model_id`,`model_type`),
  KEY `model_has_permissions_model_id_model_type_index` (`model_id`,`model_type`),
  CONSTRAINT `model_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `model_has_permissions`
--

LOCK TABLES `model_has_permissions` WRITE;
/*!40000 ALTER TABLE `model_has_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `model_has_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `model_has_roles`
--

DROP TABLE IF EXISTS `model_has_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `model_has_roles` (
  `role_id` bigint(20) unsigned NOT NULL,
  `model_type` varchar(255) NOT NULL,
  `model_id` bigint(20) unsigned NOT NULL,
  PRIMARY KEY (`role_id`,`model_id`,`model_type`),
  KEY `model_has_roles_model_id_model_type_index` (`model_id`,`model_type`),
  CONSTRAINT `model_has_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `model_has_roles`
--

LOCK TABLES `model_has_roles` WRITE;
/*!40000 ALTER TABLE `model_has_roles` DISABLE KEYS */;
INSERT INTO `model_has_roles` VALUES (1,'App\\Models\\User',1),(2,'App\\Models\\User',2),(3,'App\\Models\\User',3);
/*!40000 ALTER TABLE `model_has_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mutations`
--

DROP TABLE IF EXISTS `mutations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mutations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `item_id` bigint(20) unsigned NOT NULL,
  `type` enum('in','out') NOT NULL,
  `quantity` int(11) NOT NULL,
  `stock_after` int(10) unsigned DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `mutations_user_id_foreign` (`user_id`),
  KEY `mutations_item_id_foreign` (`item_id`),
  CONSTRAINT `mutations_item_id_foreign` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `mutations_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mutations`
--

LOCK TABLES `mutations` WRITE;
/*!40000 ALTER TABLE `mutations` DISABLE KEYS */;
INSERT INTO `mutations` VALUES (1,2,7,'in',7,5,'Restock berkala supplier','2026-12-12 04:15:00','2026-12-12 04:15:00'),(2,2,10,'out',2,4,'Penyesuaian stok gudang','2026-12-12 04:35:00','2026-12-12 04:35:00'),(3,2,6,'in',6,32,'Restock berkala supplier','2026-12-13 03:15:00','2026-12-13 03:15:00'),(4,2,9,'out',4,20,'Penyesuaian stok gudang','2026-12-13 03:35:00','2026-12-13 03:35:00'),(5,2,5,'in',5,3,'Restock berkala supplier','2026-12-14 07:15:00','2026-12-14 07:15:00'),(6,2,8,'out',3,15,'Penyesuaian stok gudang','2026-12-14 07:35:00','2026-12-14 07:35:00'),(7,2,4,'in',8,12,'Restock berkala supplier','2026-12-15 06:15:00','2026-12-15 06:15:00'),(8,2,7,'out',2,5,'Penyesuaian stok gudang','2026-12-15 06:35:00','2026-12-15 06:35:00'),(9,2,3,'in',7,4,'Restock berkala supplier','2026-12-16 05:15:00','2026-12-16 05:15:00'),(10,2,6,'out',4,32,'Penyesuaian stok gudang','2026-12-16 05:35:00','2026-12-16 05:35:00'),(11,2,2,'in',6,24,'Restock berkala supplier','2026-12-17 04:15:00','2026-12-17 04:15:00'),(12,2,5,'out',3,3,'Penyesuaian stok gudang','2026-12-17 04:35:00','2026-12-17 04:35:00'),(13,2,1,'in',5,18,'Restock berkala supplier','2026-12-18 03:15:00','2026-12-18 03:15:00'),(14,2,4,'out',2,12,'Penyesuaian stok gudang','2026-12-18 03:35:00','2026-12-18 03:35:00'),(15,2,13,'in',8,2,'Penambahan stok gudang','2026-12-24 02:15:00','2026-12-24 02:15:00'),(16,1,18,'out',4,12,'Pengambilan barang rusak','2026-12-24 07:40:00','2026-12-24 07:40:00'),(17,1,11,'in',6,1,'Barang datang dari distributor','2026-12-25 04:15:00','2026-12-25 04:15:00'),(18,2,16,'out',3,6,'Penyesuaian stok opname','2026-12-25 09:40:00','2026-12-25 09:40:00'),(19,2,9,'in',14,20,'Restock supplier mingguan','2026-12-26 03:15:00','2026-12-26 03:15:00'),(20,1,14,'out',2,7,'Display etalase toko','2026-12-26 08:40:00','2026-12-26 08:40:00'),(21,1,7,'in',12,3,'Restock akhir bulan','2026-12-27 02:15:00','2026-12-27 02:15:00'),(22,2,12,'out',5,11,'Transfer stok cabang','2026-12-27 07:40:00','2026-12-27 07:40:00'),(23,2,5,'in',10,3,'Penambahan stok gudang','2026-12-28 04:15:00','2026-12-28 04:15:00'),(24,1,10,'out',4,2,'Pengambilan barang rusak','2026-12-28 09:40:00','2026-12-28 09:40:00'),(25,1,3,'in',8,4,'Barang datang dari distributor','2026-12-29 03:15:00','2026-12-29 03:15:00'),(26,2,8,'out',3,15,'Penyesuaian stok opname','2026-12-29 08:40:00','2026-12-29 08:40:00'),(27,2,1,'in',6,18,'Restock supplier mingguan','2026-12-30 02:15:00','2026-12-30 02:15:00'),(28,1,6,'out',2,30,'Display etalase toko','2026-12-30 07:40:00','2026-12-30 07:40:00');
/*!40000 ALTER TABLE `mutations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `permissions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `guard_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_name_guard_name_unique` (`name`,`guard_name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'view-dashboard','web','2026-12-18 15:54:05','2026-12-18 15:54:05'),(2,'manage-categories','web','2026-12-18 15:54:05','2026-12-18 15:54:05'),(3,'manage-items','web','2026-12-18 15:54:05','2026-12-18 15:54:05'),(4,'manage-mutations','web','2026-12-18 15:54:05','2026-12-18 15:54:05'),(5,'access-pos','web','2026-12-18 15:54:05','2026-12-18 15:54:05'),(6,'view-reports','web','2026-12-18 15:54:05','2026-12-18 15:54:05'),(7,'manage-users','web','2026-12-18 15:54:05','2026-12-18 15:54:05');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_has_permissions`
--

DROP TABLE IF EXISTS `role_has_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `role_has_permissions` (
  `permission_id` bigint(20) unsigned NOT NULL,
  `role_id` bigint(20) unsigned NOT NULL,
  PRIMARY KEY (`permission_id`,`role_id`),
  KEY `role_has_permissions_role_id_foreign` (`role_id`),
  CONSTRAINT `role_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_has_permissions_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_has_permissions`
--

LOCK TABLES `role_has_permissions` WRITE;
/*!40000 ALTER TABLE `role_has_permissions` DISABLE KEYS */;
INSERT INTO `role_has_permissions` VALUES (1,1),(1,2),(1,3),(2,1),(2,2),(3,1),(3,2),(4,1),(4,2),(5,1),(5,2),(5,3),(6,1),(6,2),(7,1);
/*!40000 ALTER TABLE `role_has_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `roles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `guard_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_name_guard_name_unique` (`name`,`guard_name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Super Admin','web','2026-12-18 15:54:06','2026-12-18 15:54:06'),(2,'Admin','web','2026-12-18 15:54:06','2026-12-18 15:54:06'),(3,'Kasir','web','2026-12-18 15:54:06','2026-12-18 15:54:06');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `settings` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(255) NOT NULL,
  `value` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `settings_key_unique` (`key`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'app_name','SMART INVENTORY','2026-12-18 15:54:08','2026-12-18 15:54:08'),(2,'address','Jl. Ciledug Raya No. 99, Jakarta Selatan','2026-12-18 15:54:08','2026-12-18 15:54:08'),(3,'phone','0812-3456-7890','2026-12-18 15:54:08','2026-12-18 15:54:08'),(4,'operating_hours','08:00 - 21:00 WIB','2026-12-18 15:54:08','2026-12-18 15:54:08'),(5,'tax_percentage','0','2026-12-18 15:54:08','2026-12-18 15:54:08'),(6,'receipt_footer','Terima kasih telah berbelanja.','2026-12-18 15:54:08','2026-12-18 15:54:08'),(7,'currency','Rp','2026-12-18 15:54:08','2026-12-18 15:54:08');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `suppliers` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES (1,'PT Alat Tulis Nusantara','021-5551234','sales@atknusantara.co.id','Jl. Industri No. 12, Jakarta Barat','2026-12-30 08:48:31','2026-12-30 08:48:31'),(2,'CV Kertas Jaya Abadi','021-5555678','order@kertasjaya.co.id','Jl. Daan Mogot KM 8, Tangerang','2026-12-30 08:48:31','2026-12-30 08:48:31'),(3,'Toko Grosir Pelangi','0812-9000-1122','grosir@pelangiatk.id','Jl. Pasar Baru No. 45, Jakarta Pusat','2026-12-30 08:48:31','2026-12-30 08:48:31'),(4,'UD Sinar Edukasi','0813-4567-8899','info@sinaredukasi.id','Jl. Raya Margonda No. 108, Depok','2026-12-30 08:48:31','2026-12-30 08:48:31');
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transaction_details`
--

DROP TABLE IF EXISTS `transaction_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `transaction_details` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `transaction_id` bigint(20) unsigned NOT NULL,
  `item_id` bigint(20) unsigned NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` int(11) NOT NULL,
  `subtotal` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `transaction_details_transaction_id_foreign` (`transaction_id`),
  KEY `transaction_details_item_id_foreign` (`item_id`),
  CONSTRAINT `transaction_details_item_id_foreign` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `transaction_details_transaction_id_foreign` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transaction_details`
--

LOCK TABLES `transaction_details` WRITE;
/*!40000 ALTER TABLE `transaction_details` DISABLE KEYS */;
INSERT INTO `transaction_details` VALUES (1,1,6,2,3500,7000,'2026-12-18 15:54:08','2026-12-18 15:54:08'),(2,1,1,3,2500,7500,'2026-12-18 15:54:08','2026-12-18 15:54:08'),(3,2,5,2,2000,4000,'2026-12-18 15:54:08','2026-12-18 15:54:08'),(4,2,10,3,3000,9000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(5,3,4,2,1500,3000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(6,3,9,3,1000,3000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(7,4,3,2,1000,2000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(8,4,8,3,1000,3000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(9,5,2,2,3000,6000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(10,5,7,3,4500,13500,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(11,6,1,2,2500,5000,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(12,6,6,3,3500,10500,'2026-12-18 15:54:09','2026-12-18 15:54:09'),(13,7,6,1,3500,3500,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(14,7,11,1,5000,5000,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(15,7,19,1,8500,8500,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(16,7,14,1,4500,4500,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(17,7,18,1,2500,2500,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(18,7,7,1,4500,4500,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(19,7,10,1,3000,3000,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(20,7,17,1,14000,14000,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(21,8,7,1,4500,4500,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(22,8,18,1,2500,2500,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(23,8,11,1,5000,5000,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(24,8,6,1,3500,3500,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(25,8,19,1,8500,8500,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(26,8,17,1,14000,14000,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(27,8,10,1,3000,3000,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(28,8,14,1,4500,4500,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(29,9,6,2,3500,7000,'2026-12-30 06:33:14','2026-12-30 06:33:14'),(30,9,2,3,3000,9000,'2026-12-30 06:33:14','2026-12-30 06:33:14'),(31,10,20,2,4000,8000,'2026-12-30 06:33:14','2026-12-30 06:33:14'),(32,10,1,4,2500,10000,'2026-12-30 06:33:14','2026-12-30 06:33:14'),(33,11,6,1,3500,3500,'2026-12-30 06:33:14','2026-12-30 06:33:14'),(34,11,20,1,4000,4000,'2026-12-30 06:33:14','2026-12-30 06:33:14'),(35,11,2,2,3000,6000,'2026-12-30 06:33:14','2026-12-30 06:33:14');
/*!40000 ALTER TABLE `transaction_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `transactions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `invoice_number` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `total_amount` int(11) NOT NULL,
  `pay_amount` int(11) NOT NULL,
  `change_amount` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `transactions_invoice_number_unique` (`invoice_number`),
  KEY `transactions_user_id_foreign` (`user_id`),
  CONSTRAINT `transactions_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,'INV-20261213-001',3,14500,20000,5500,'2026-12-13 07:30:00','2026-12-13 07:30:00'),(2,'INV-20261214-002',3,13000,20000,7000,'2026-12-14 07:30:00','2026-12-14 07:30:00'),(3,'INV-20261215-003',3,6000,10000,4000,'2026-12-15 07:30:00','2026-12-15 07:30:00'),(4,'INV-20261216-004',3,5000,10000,5000,'2026-12-16 07:30:00','2026-12-16 07:30:00'),(5,'INV-20261217-005',3,19500,20000,500,'2026-12-17 07:30:00','2026-12-17 07:30:00'),(6,'INV-20261218-006',3,15500,20000,4500,'2026-12-18 07:30:00','2026-12-18 07:30:00'),(7,'INV-20261218233239-796',1,45500,50000,4500,'2026-12-18 16:32:39','2026-12-18 16:32:39'),(8,'INV-20261226151013-678',1,45500,50000,4500,'2026-12-26 08:10:13','2026-12-26 08:10:13'),(9,'INV-20261228-U327',3,16000,20000,4000,'2026-12-28 03:20:00','2026-12-28 03:20:00'),(10,'INV-20261229-U242',2,18000,20000,2000,'2026-12-29 04:20:00','2026-12-29 04:20:00'),(11,'INV-20261230-U185',3,13500,20000,6500,'2026-12-30 05:20:00','2026-12-30 05:20:00');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Dia Harum','superadmin@tes.com',NULL,'$2y$12$HFQQ7r/pPwqzC6zeTSlkEudu20oRkkhmZwZWA3b6Houd0dS7jFmCG',NULL,'2026-12-18 15:54:06','2026-12-30 08:48:28'),(2,'Ghina Alyana','admin@tes.com',NULL,'$2y$12$.rTUmzvAbCzXCcG1jWRGB.FR/b6y25gJwBYVeYr4MypHw6KaxMUCG',NULL,'2026-12-18 15:54:07','2026-12-30 08:48:30'),(3,'Najla Amalia','kasir@tes.com',NULL,'$2y$12$mu0Ldc7OamFhfUpUBZjVG.DetUjErpLcxwxvYtW18tuJ2mMXgTmte',NULL,'2026-12-18 15:54:08','2026-12-30 08:48:31');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'db_sistem_terintegrasi'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-30 15:48:32
