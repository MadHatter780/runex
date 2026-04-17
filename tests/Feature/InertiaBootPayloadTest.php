<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the home page response includes inertia boot payload markup', function () {
    $this->actingAs(User::factory()->create());

    $response = $this->get(route('home.index'));

    $response
        ->assertSuccessful()
        ->assertSee('<script data-page="app" type="application/json">', false)
        ->assertSee('<div id="app" data-page="', false);
});
