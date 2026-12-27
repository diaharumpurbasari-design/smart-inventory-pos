<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'success' => true,
        'app' => config('app.name'),
        'message' => 'Smart Inventory REST API is running.',
        'docs_hint' => 'Use /api/* endpoints with JWT Bearer token.',
    ]);
});
