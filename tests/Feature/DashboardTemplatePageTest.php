<?php

use App\Models\DashboardTemplate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

test('template page uses dashboard cards from active template', function () {
    $user = User::factory()->create();

    DashboardTemplate::query()->create([
        'name' => 'Template Monitoring Plant',
        'slug' => 'template-monitoring-plant',
        'description' => 'Template monitoring plant aktif.',
        'dashboard_cards' => [
            [
                'title' => 'Steam Boiler',
                'subtitle' => 'Dashboard tekanan dan temperatur boiler',
                'category' => 'Utilities',
                'description' => 'Template monitoring untuk area steam plant.',
                'location' => 'Steam Plant',
                'imageUrl' => 'https://example.com/boiler.jpg',
                'accent' => 'amber',
            ],
        ],
        'is_active' => true,
    ]);

    $this->actingAs($user)
        ->get('/template/list')
        ->assertOk()
        ->assertSee('Steam Boiler')
        ->assertSee('Steam Plant');
});

test('template page falls back to default cards when template table is unavailable', function () {
    Schema::drop('dashboard_templates');

    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/template/list')
        ->assertOk()
        ->assertSee('Listrik 3 Phase')
        ->assertSee('Water Monitoring');
});

test('authenticated user can save dashboard card order', function () {
    $user = User::factory()->create();

    $template = DashboardTemplate::query()->create([
        'name' => 'Template Monitoring Plant',
        'slug' => 'template-monitoring-plant',
        'description' => 'Template monitoring plant aktif.',
        'dashboard_cards' => [
            [
                'title' => 'Steam Boiler',
                'subtitle' => 'Dashboard tekanan dan temperatur boiler',
                'category' => 'Utilities',
                'description' => 'Template monitoring untuk area steam plant.',
                'location' => 'Steam Plant',
                'imageUrl' => 'https://example.com/boiler.jpg',
                'accent' => 'amber',
            ],
            [
                'title' => 'Panel MCC',
                'subtitle' => 'Dashboard distribusi daya utama',
                'category' => 'Energy',
                'description' => 'Template monitoring untuk panel MCC.',
                'location' => 'MCC Room',
                'imageUrl' => 'https://example.com/mcc.jpg',
                'accent' => 'sky',
            ],
        ],
        'is_active' => true,
    ]);

    $this->actingAs($user)
        ->put(route('management.template.card-order.update', $template), [
            'ordered_titles' => [
                'Panel MCC',
                'Steam Boiler',
            ],
        ])
        ->assertRedirect(route('management.template.index'));

    $cards = $template->fresh()->dashboard_cards;

    expect($cards)
        ->toBeArray()
        ->and($cards[0]['title'])->toBe('Panel MCC')
        ->and($cards[1]['title'])->toBe('Steam Boiler');
});
