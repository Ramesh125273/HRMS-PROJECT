<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'HRMS Management API',
        'version' => '1.0.0',
        'status' => 'online',
    ]);
});

// Fallback for serving storage files when storage:link is not yet created
Route::get('storage/avatars/{filename}', function ($filename) {
    $path = storage_path('app/public/avatars/' . $filename);
    if (!file_exists($path)) {
        abort(404);
    }
    return response()->file($path);
});