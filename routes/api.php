<?php

use App\Http\Controllers\Api\DetailControllerApi;
use App\Http\Controllers\Api\MonitoringKwhApiController;
use App\Http\Controllers\Api\TelegramApiController;
use App\Http\Middleware\EnsureLokasiIsAccessible;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/testtelegram', [TelegramApiController::class, 'kirim']);
Route::post('/telegram/webhook', [TelegramApiController::class, 'webhook']);

Route::get('/detail/voltage', [DetailControllerApi::class, 'index_detail_voltage']);
Route::get('/detail/voltage/anomaly', [DetailControllerApi::class, 'anomaly_data']);
Route::get('/chart', [DetailControllerApi::class, 'chart_data']);
Route::middleware(['web', 'auth'])
    ->get('/monitoring/{lokasi:slug}/hourly-kwh-peaks', [MonitoringKwhApiController::class, 'hourlyPeaks'])
    ->middleware(EnsureLokasiIsAccessible::class)
    ->name('api.monitoring.hourly-kwh-peaks');
Route::middleware(['web', 'auth'])
    ->get('/history/{lokasi:slug}/kwh-chart', [MonitoringKwhApiController::class, 'historyChart'])
    ->middleware(EnsureLokasiIsAccessible::class)
    ->name('api.history.kwh-chart');
Route::middleware(['web', 'auth'])
    ->get('/history/{lokasi:slug}/kwh-table', [MonitoringKwhApiController::class, 'historyTable'])
    ->middleware(EnsureLokasiIsAccessible::class)
    ->name('api.history.kwh-table');
Route::middleware(['web', 'auth'])
    ->get('/history/{lokasi:slug}/export', [MonitoringKwhApiController::class, 'historyExport'])
    ->middleware(EnsureLokasiIsAccessible::class)
    ->name('api.history.export');
