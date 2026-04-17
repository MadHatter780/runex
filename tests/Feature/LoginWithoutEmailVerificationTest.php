<?php

use App\Mail\LoginOtpMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('unverified users can login directly without email otp verification', function () {
    Mail::fake();

    $user = User::factory()->unverified()->create();
    $captcha = 'ABCD2345';

    $response = $this
        ->withSession(['login_captcha' => $captcha])
        ->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
            'captcha' => $captcha,
        ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(config('fortify.home'));
    Mail::assertNotSent(LoginOtpMail::class);
});
