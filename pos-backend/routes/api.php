<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\UserController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\SupplierController;

// Rutas de usuarios
Route::apiResource('users', UserController::class);

// Rutas del sistema POS
Route::apiResource('customers', CustomerController::class);
Route::apiResource('products', ProductController::class);
Route::apiResource('sales', SaleController::class);
Route::apiResource('categories', CategoryController::class);
Route::apiResource('suppliers', SupplierController::class);

// Ruta de prueba de conexión
Route::get('/test', function () {
    return response()->json([
        'status' => 'success',
        'message' => '¡React y Laravel están conectados!'
    ]);
});

// Ruta protegida
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});