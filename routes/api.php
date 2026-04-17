<?php

use App\Http\Controllers\Api\DetailControllerApi;
use App\Http\Controllers\Api\MonitoringKwhApiController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/detail/voltage', [DetailControllerApi::class, 'index_detail_voltage']);
Route::get('/detail/voltage/anomaly', [DetailControllerApi::class, 'anomaly_data']);
Route::get('/chart', [DetailControllerApi::class, 'chart_data']);
Route::middleware(['web', 'auth'])
    ->get('/monitoring/{lokasi:slug}/hourly-kwh-peaks', [MonitoringKwhApiController::class, 'hourlyPeaks'])
    ->name('api.monitoring.hourly-kwh-peaks');
Route::middleware(['web', 'auth'])
    ->get('/history/{lokasi:slug}/kwh-chart', [MonitoringKwhApiController::class, 'historyChart'])
    ->name('api.history.kwh-chart');
Route::middleware(['web', 'auth'])
    ->get('/history/{lokasi:slug}/kwh-table', [MonitoringKwhApiController::class, 'historyTable'])
    ->name('api.history.kwh-table');
Route::middleware(['web', 'auth'])
    ->get('/history/{lokasi:slug}/export', [MonitoringKwhApiController::class, 'historyExport'])
    ->name('api.history.export');
