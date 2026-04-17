<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dashboard_templates', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->json('dashboard_cards');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        DB::table('dashboard_templates')->insert([
            'name' => 'Monitoring Template Default',
            'slug' => 'monitoring-template-default',
            'description' => 'Template awal untuk halaman katalog dashboard berbasis foto.',
            'dashboard_cards' => json_encode([
                [
                    'title' => 'Listrik 3 Phase',
                    'subtitle' => 'Panel utama gedung produksi dan utilitas utama',
                    'category' => 'Energy',
                    'description' => 'Template visual untuk dashboard panel beban besar dengan fokus ke area mesin, utilitas, dan distribusi daya utama.',
                    'location' => 'Gedung Produksi',
                    'imageUrl' => 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
                    'accent' => 'sky',
                ],
                [
                    'title' => 'Listrik 1 Phase',
                    'subtitle' => 'Sub panel kantor, ruang kerja, dan area servis',
                    'category' => 'Sub Panel',
                    'description' => 'Cocok untuk kebutuhan monitoring konsumsi harian, area kantor, dan visual panel yang lebih ringan.',
                    'location' => 'Office Utility',
                    'imageUrl' => 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
                    'accent' => 'emerald',
                ],
                [
                    'title' => 'Water Monitoring',
                    'subtitle' => 'Flow meter untuk distribusi air dan kontrol kebocoran',
                    'category' => 'Utilities',
                    'description' => 'Dipakai untuk dashboard utilitas air dengan visual pipa distribusi, debit, dan monitoring kebocoran.',
                    'location' => 'Distribusi Air',
                    'imageUrl' => 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
                    'accent' => 'amber',
                ],
                [
                    'title' => 'Air Quality',
                    'subtitle' => 'Kualitas udara, ventilasi, dan kepadatan partikel',
                    'category' => 'Environment',
                    'description' => 'Ideal untuk menampilkan kualitas udara, ventilasi area kerja, dan pengawasan lingkungan dalam satu tampilan.',
                    'location' => 'Indoor Environment',
                    'imageUrl' => 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80',
                    'accent' => 'sky',
                ],
            ], JSON_THROW_ON_ERROR),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('dashboard_templates');
    }
};
