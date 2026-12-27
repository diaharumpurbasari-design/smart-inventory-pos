# Smart Inventory & POS — Decoupled Full-Stack Web App

A minimalist, decoupled **Inventory Management & Point of Sale (POS)** web application built with a **Laravel 12 JWT REST API** backend and a **React 19 + Tailwind CSS** single-page frontend.

## Key Features

- **JWT Authentication & Role Permissions**: Powered by `php-open-source-saver/jwt-auth` and `spatie/laravel-permission`.
- **Inventory & Stock Control**: Manage categories, items, stock levels (`StockService`), and stock mutations (inbound/outbound adjustments).
- **Point of Sale (POS) Transactions**: Real-time cashier workflow with automatic stock deduction and transaction history.
- **Reporting & Audit Trail**: Dashboard KPI summary, transaction reports, and user activity logging.
- **Minimalist Clean UI**: Distraction-free layout engineered for fast daily cashier & warehouse operations.

## Project Structure

```text
smart-inventory-pos/
├── backend/    # Laravel 12 REST API + JWT Auth + Spatie Permission
└── frontend/   # React 19 + Vite + Tailwind CSS + Axios + React Router
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate:fresh --seed
php artisan serve
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Roadmap & Future Improvements

- Barcode / QR scanner hardware input shortcut in the cashier screen.
- Exportable PDF & CSV monthly stock opname reports.

---
Developed by **Dia Harum Purbasari**
