<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ItemController;
use App\Http\Controllers\Api\MutationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Route Publik Autentikasi
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/refresh', [AuthController::class, 'refresh']);

// Route Terlindungi JWT (Semua Role Terlogin)
Route::middleware('auth:api')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);

    // Dashboard & Pengaturan Toko (untuk header & struk POS semua role)
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/settings', [SettingController::class, 'index']);

    // Barang & Kategori (Read-only untuk Kasir, full CRUD untuk Admin & Super Admin)
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{id}', [CategoryController::class, 'show'])->whereNumber('id');
    Route::get('/suppliers', [SupplierController::class, 'index']);
    Route::get('/suppliers/{id}', [SupplierController::class, 'show'])->whereNumber('id');
    Route::get('/items', [ItemController::class, 'index']);
    Route::get('/items/{id}', [ItemController::class, 'show'])->whereNumber('id');

    // Kasir & Transaksi POS (Semua Role)
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::get('/transactions/{id}', [TransactionController::class, 'show'])->whereNumber('id');

    // Khusus Admin & Super Admin
    Route::middleware('role:Super Admin|Admin,api')->group(function () {
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update'])->whereNumber('id');
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->whereNumber('id');

        Route::post('/suppliers', [SupplierController::class, 'store']);
        Route::put('/suppliers/{id}', [SupplierController::class, 'update'])->whereNumber('id');
        Route::delete('/suppliers/{id}', [SupplierController::class, 'destroy'])->whereNumber('id');

        Route::get('/items/export/csv', [ItemController::class, 'exportCsv']);
        Route::post('/items/import/csv', [ItemController::class, 'importCsv']);
        Route::post('/items', [ItemController::class, 'store']);
        Route::put('/items/{id}', [ItemController::class, 'update'])->whereNumber('id');
        Route::delete('/items/{id}', [ItemController::class, 'destroy'])->whereNumber('id');

        Route::get('/mutations', [MutationController::class, 'index']);
        Route::post('/mutations', [MutationController::class, 'store']);

        Route::get('/reports', [ReportController::class, 'index']);
        Route::get('/reports/export/csv', [ReportController::class, 'exportCsv']);
    });

    // Khusus Super Admin
    Route::middleware('role:Super Admin,api')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}', [UserController::class, 'update'])->whereNumber('id');
        Route::delete('/users/{id}', [UserController::class, 'destroy'])->whereNumber('id');

        Route::get('/activity-logs', [ActivityLogController::class, 'index']);

        Route::put('/settings', [SettingController::class, 'update']);
        Route::get('/backup/download', [SettingController::class, 'backupSql']);
    });
});
