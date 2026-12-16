<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TokenController;


// Public Authentication Routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Legacy direct endpoints for backward compatibility with frontend
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Employee list for task assignment
Route::get('/employees', [TaskController::class, 'getEmployees']);

// Projects, Tasks & Tokens CRUD routes
Route::apiResource('projects', ProjectController::class);
Route::apiResource('tasks', TaskController::class);
Route::apiResource('tokens', TokenController::class);

Route::middleware('auth:api')->group(function () {

    // Current User Profile & Security
    Route::prefix('auth')->group(function () {
        Route::get('/profile', [AuthController::class, 'profile']);
        Route::post('/profile', [AuthController::class, 'updateProfile']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
        Route::post('/change-password', [AuthController::class, 'changePassword']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/refresh', [AuthController::class, 'refresh']);
    });

    // Profile & Logout Aliases
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Admin Only: Complete User Management Module
    Route::middleware('role:admin')->group(function () {
        // User Statistics
        Route::get('/users/stats', [UserController::class, 'stats']);

        // Bulk operations
        Route::post('/users/bulk-delete', [UserController::class, 'bulkDelete']);
        Route::post('/users/bulk-status', [UserController::class, 'bulkStatus']);

        // Status toggle
        Route::patch('/users/{id}/status', [UserController::class, 'toggleStatus']);

        // User Management CRUD
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::get('/users/{id}', [UserController::class, 'show']);
        Route::post('/users/{id}', [UserController::class, 'update']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
    });
});
