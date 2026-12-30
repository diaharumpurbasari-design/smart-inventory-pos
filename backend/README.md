# Smart Inventory & POS — Backend (Laravel 12 REST API)

Backend REST API untuk aplikasi **Smart Inventory & POS** (Proyek Akhir / UAS Pemrograman Web Tingkat Mahir).

## Spesifikasi Teknis
- **Framework:** Laravel 12 (diizinkan oleh dosen pengampu). *Catatan: pengujian lokal di lingkungan pengembangan menggunakan XAMPP dengan PHP 8.2.12 — versi tersebut merupakan environment pengujian kami, bukan batas versi dari dosen.*
- **Database:** MySQL / MariaDB (`db_sistem_terintegrasi` — 14 file migration, 22 tabel fisik, 10 entitas inti pada ERD utama)
- **Autentikasi:** JWT (`php-open-source-saver/jwt-auth`)
- **Otorisasi:** Spatie Laravel Permission (3 role: **Super Admin**, **Admin**, **Kasir**)

## Modul CRUD Lengkap (4 Modul)
1. **Kategori Barang** (`/api/categories`) — *Admin & Super Admin*
2. **Data Supplier** (`/api/suppliers`) — *Admin & Super Admin*
3. **Daftar Barang** (`/api/items` + upload foto + CSV) — *Admin & Super Admin* (`Kasir`: read-only)
4. **Manajemen User** (`/api/users`) — *khusus Super Admin*

## Akun Demo (Password: `password123`)

| Nama | Role | Email |
| :--- | :--- | :--- |
| Dia Harum | Super Admin | `superadmin@tes.com` |
| Ghina Alyana | Admin | `admin@tes.com` |
| Najla Amalia | Kasir | `kasir@tes.com` |

## Cara Menjalankan Backend

```powershell
composer install
copy .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan storage:link
php artisan serve --port=8000
```

- Sesuaikan kredensial database pada `.env` (`DB_DATABASE=db_sistem_terintegrasi`).
- Import `db_sistem_terintegrasi.sql` di phpMyAdmin **atau** jalankan `php artisan migrate --seed` pada database kosong.
- Jalankan pengujian otomatis backend dengan: `php artisan test` (hasil terakhir: **7 passed, 76 assertions**).
