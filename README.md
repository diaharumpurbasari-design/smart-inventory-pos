# Smart Inventory & POS — UAS Pemrograman Web Tingkat Mahir

Aplikasi Sistem Informasi Inventori & Kasir (POS) yang dikembangkan dari Proyek UTS (Kelompok AF) menjadi arsitektur **terpisah (decoupled)** antara **Laravel 12 REST API (JWT)** dan **React 19 SPA (Vite + Tailwind CSS v4)** dengan tampilan pastel lembut (**Cokelat Soft, Coquette Pink, Baby Blue, Sage Green, dan Butter Yellow**).

## Tim Penyusun

| No | Nama Lengkap | NIM | Role Demo |
| :---: | :--- | :--- | :--- |
| 1 | Dia Harum Purbasari | 2411501519 | Super Admin |
| 2 | Ghina Alyana Arika | 2411501899 | Admin |
| 3 | Najla Nur Amalia Salim | 2411501816 | Kasir |

## Struktur Proyek

```text
sistem-terintegrasi-uas/
├── backend/    # Laravel 12 REST API + JWT Auth + Spatie Role Permission + MySQL
└── frontend/   # React 19 + Vite + Tailwind CSS v4 + Axios + React Router + Lucide
```

## Modul CRUD Lengkap (4 Modul)

1. **Kategori Barang** (`GET`, `POST`, `PUT`, `DELETE /api/categories`) — *Admin & Super Admin*
2. **Data Supplier** (`GET`, `POST`, `PUT`, `DELETE /api/suppliers`) — *Admin & Super Admin*
3. **Daftar Barang** (`GET`, `POST`, `PUT`, `DELETE /api/items` + Upload Foto + CSV) — *Admin & Super Admin* (`Kasir`: read-only)
4. **Manajemen User** (`GET`, `POST`, `PUT`, `DELETE /api/users`) — *khusus Super Admin*

## Cara Menjalankan (Lokal)

### 1. Database MySQL / MariaDB
1. Nyalakan **Apache & MySQL** di XAMPP Control Panel.
2. Buat database kosong bernama **`db_sistem_terintegrasi`** di `http://localhost/phpmyadmin`.
3. Import file **`backend/db_sistem_terintegrasi.sql`** (terdiri dari **14 file migration → 22 tabel fisik MySQL**, termasuk **10 entitas inti** pada ERD utama, tabel pivot Spatie Permission, dan tabel sistem Laravel; berisi 4 supplier, 20 barang dengan foto `1:1`, mutasi 7 hari, transaksi, dan log aktivitas).

### 2. Backend (`backend/`)
```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan storage:link
php artisan serve --port=8000
```
*(Lewati `copy .env.example .env` jika file `.env` sudah ada. Perintah `php artisan storage:link` wajib dijalankan 1x agar foto barang tampil.)*
API berjalan di **`http://127.0.0.1:8000`**.

### 3. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
Aplikasi React berjalan di **`http://localhost:5173`**.

## Akun Demo

| Nama | Role | Email | Password |
| :--- | :--- | :--- | :--- |
| Dia Harum | Super Admin | `superadmin@tes.com` | `password123` |
| Ghina Alyana | Admin | `admin@tes.com` | `password123` |
| Najla Amalia | Kasir | `kasir@tes.com` | `password123` |

## Daftar Endpoint REST API (`/api`)

- **Autentikasi:** `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`, `POST /auth/logout`, `PUT /profile`, `PUT /profile/password`
- **Dashboard & Pengaturan:** `GET /dashboard`, `GET /settings`
- **Kategori (CRUD):** `GET /categories`, `GET /categories/{id}`, `POST /categories`, `PUT /categories/{id}`, `DELETE /categories/{id}`
- **Supplier (CRUD):** `GET /suppliers`, `GET /suppliers/{id}`, `POST /suppliers`, `PUT /suppliers/{id}`, `DELETE /suppliers/{id}`
- **Barang (CRUD + Foto + CSV):** `GET /items`, `GET /items/{id}`, `POST /items`, `POST (_method=PUT) /items/{id}`, `DELETE /items/{id}`, `GET /items/export/csv`, `POST /items/import/csv`
- **Mutasi Stok:** `GET /mutations`, `POST /mutations`
- **Kasir POS & Laporan:** `POST /transactions`, `GET /transactions/{id}`, `GET /reports`, `GET /reports/export/csv`
- **Sistem (Super Admin):** `GET/POST/PUT/DELETE /users`, `GET /activity-logs`, `PUT /settings`, `GET /backup/download`

## Pengujian Otomatis

```powershell
cd backend
php artisan test
```
Hasil terakhir: **7 passed (76 assertions)**.
