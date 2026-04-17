<?php

use App\Http\Controllers\Auth\LoginOtpController;
use App\Http\Controllers\BreakdownController;
use App\Http\Controllers\DetailController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\LokasiController;
use App\Http\Controllers\MonitoringController;
use App\Http\Controllers\PerusahaanController;
use App\Http\Controllers\TemplateController;
use App\Http\Controllers\TipeMonitoringController;
use App\Http\Controllers\UserManagementController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Route::get('/', function () {
//     return Inertia::render('welcome', [
//         'canRegister' => Features::enabled(Features::registration()),
//     ]);
// })->name('home');

// Route::middleware(['auth', 'verified'])->group(function () {
//     Route::get('dashboard', function () {
//         return Inertia::render('dashboard');
//     })->name('dashboard');
// });

// Route::get('/asa', function () {
//     return Inertia::render('map');
// });

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::get('/home/user', function () {
    return Inertia::render('v2/home/user-home');
});

Route::get('/login/captcha', [LoginController::class, 'captcha'])
    ->middleware('guest')
    ->name('login.captcha');

Route::get('/login/verify-otp', [LoginOtpController::class, 'create'])
    ->middleware('guest')
    ->name('login.otp.create');
Route::post('/login/verify-otp', [LoginOtpController::class, 'store'])
    ->middleware('guest')
    ->name('login.otp.store');
Route::post('/login/verify-otp/resend', [LoginOtpController::class, 'resend'])
    ->middleware('guest')
    ->name('login.otp.resend');

// Route::get('/login', [LoginController::class, 'index'])->name('login.index');
Route::middleware(['auth'])->group(function () {
    Route::get('/moniotring', function () {
        abort(404);
    });

    Route::get('/home', [HomeController::class, 'index'])->name('home.index');
    Route::get('/monitoring', [MonitoringController::class, 'index'])->name('monitoring.index');
    Route::get('/monitoring/{lokasi:slug}/{tipeMonitoring?}', [MonitoringController::class, 'show'])->name('monitoring.show');
    Route::get('/history/{lokasi:slug}', [HistoryController::class, 'index'])->name('history.index');

    Route::get('/breakdown/voltage', [BreakdownController::class, 'index_voltage'])->name('breakdown.voltage.index');
    Route::get('/breakdown/current', [BreakdownController::class, 'index_current'])->name('breakdown.current.index');
    Route::get('/breakdown/voltage/detail', [DetailController::class, 'index_detail_voltage'])->name('breakdown.voltage.detail');

    Route::get('/management/user', [UserManagementController::class, 'index'])->name('management.user');
    Route::post('/management/user', [UserManagementController::class, 'store'])->name('management.user.store');
    Route::put('/management/user/{user}', [UserManagementController::class, 'update'])->name('management.user.update');
    Route::put('/management/user/{user}/perusahaan', [UserManagementController::class, 'syncPerusahaan'])->name('management.user.perusahaan.sync');
    Route::delete('/management/user/{user}', [UserManagementController::class, 'destroy'])->name('management.user.destroy');
    Route::get('/management/perusahaan', [PerusahaanController::class, 'index'])->name('management.perusahaan');
    Route::post('/management/perusahaan', [PerusahaanController::class, 'store'])->name('management.perusahaan.store');
    Route::put('/management/perusahaan/{perusahaan}', [PerusahaanController::class, 'update'])->name('management.perusahaan.update');
    Route::delete('/management/perusahaan/{perusahaan}', [PerusahaanController::class, 'destroy'])->name('management.perusahaan.destroy');
    Route::get('/management/tipe-monitoring', [TipeMonitoringController::class, 'index'])->name('management.tipe-monitoring');
    Route::post('/management/tipe-monitoring', [TipeMonitoringController::class, 'store'])->name('management.tipe-monitoring.store');
    Route::put('/management/tipe-monitoring/{tipeMonitoring}', [TipeMonitoringController::class, 'update'])->name('management.tipe-monitoring.update');
    Route::delete('/management/tipe-monitoring/{tipeMonitoring}', [TipeMonitoringController::class, 'destroy'])->name('management.tipe-monitoring.destroy');
    Route::get('/management/lokasi', [LokasiController::class, 'index'])->name('management.lokasi');
    Route::post('/management/lokasi', [LokasiController::class, 'store'])->name('management.lokasi.store');
    Route::put('/management/lokasi/{lokasi}', [LokasiController::class, 'update'])->name('management.lokasi.update');
    Route::delete('/management/lokasi/{lokasi}', [LokasiController::class, 'destroy'])->name('management.lokasi.destroy');
    Route::get('/management/lokasi/map', [LokasiController::class, 'map'])->name('management.lokasi.map');
    Route::get('/management/posisi-monitoring', [LokasiController::class, 'index'])->name('management.posisi-monitoring');
    Route::post('/management/posisi-monitoring', [LokasiController::class, 'store'])->name('management.posisi-monitoring.store');
    Route::put('/management/posisi-monitoring/{lokasi}', [LokasiController::class, 'update'])->name('management.posisi-monitoring.update');
    Route::delete('/management/posisi-monitoring/{lokasi}', [LokasiController::class, 'destroy'])->name('management.posisi-monitoring.destroy');
    Route::get('/management/posisi-monitoring/map', [LokasiController::class, 'map'])->name('management.posisi-monitoring.map');

    Route::get('/template/list', [TemplateController::class, 'index'])->name('template.template.index');
    Route::get('/template/dnd', [TemplateController::class, 'dnd'])->name('template.template.dnd');

    Route::put('/template/list/{dashboardTemplate}/card-order', [TemplateController::class, 'updateCardOrder'])->name('management.template.card-order.update');
});

require __DIR__.'/settings.php';
