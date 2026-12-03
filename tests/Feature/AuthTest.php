<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Filament\Auth\Pages\Login;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Livewire\Livewire;

uses(RefreshDatabase::class);

function authUser(array $overrides = [], string $role = RolesAndPermissionsSeeder::SUPER_ADMIN): User
{
    $user = User::factory()->create(array_merge([
        'email' => 'worker@zcmc.test',
        'employee_number' => 100001,
        'password' => Hash::make('secret-pass'),
        'is_active' => true,
    ], $overrides));

    Role::findOrCreate($role, RolesAndPermissionsSeeder::GUARD);
    $user->assignRole($role);

    return $user;
}

it('logs in via web session and authenticates the user', function () {
    $user = authUser();

    $response = $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
    ])
        ->assertOk()
        ->assertJsonPath('data.employee_number', 100001);

    $this->assertAuthenticatedAs($user);
});

it('logs in with email or employee id via the login field', function () {
    $user = authUser(['email' => 'ADMIN@ZCMC.TEST', 'employee_id' => 987654]);

    $this->postJson('/login', [
        'login' => 'admin@zcmc.test',
        'password' => 'secret-pass',
    ])
        ->assertOk()
        ->assertJsonPath('data.email', 'ADMIN@ZCMC.TEST');

    $this->assertAuthenticatedAs($user);

    auth()->logout();

    $this->postJson('/login', [
        'login' => '987654',
        'password' => 'secret-pass',
    ])
        ->assertOk()
        ->assertJsonPath('data.employee_id', 987654);

    $this->assertAuthenticatedAs($user);
});

it('rejects invalid credentials on the login field', function () {
    authUser(['email' => 'admin@zcmc.test']);

    $this->postJson('/login', [
        'login' => 'admin@zcmc.test',
        'password' => 'wrong-pass',
    ])
        ->assertStatus(422)
        ->assertJsonValidationErrorFor('login');

    $this->assertGuest();
});

it('remembers a web login when asked', function () {
    $user = authUser();

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
        'remember' => true,
    ])
        ->assertOk()
        ->assertCookie(Auth::guard('web')->getRecallerName());

    expect($user->refresh()->remember_token)->not->toBeNull();
});

it('remembers a sign-in on the /admin login page when asked', function () {
    $user = authUser(['email' => 'admin@zcmc.test']);

    Livewire::test(Login::class)
        ->fillForm([
            'email' => 'admin@zcmc.test',
            'password' => 'secret-pass',
            'remember' => true,
        ])
        ->call('authenticate')
        ->assertHasNoFormErrors();

    $this->assertAuthenticatedAs($user);
    expect($user->refresh()->remember_token)->not->toBeNull();
});

it('rejects invalid credentials on web login', function () {
    authUser();

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'wrong-pass',
    ])
        ->assertStatus(422)
        ->assertJsonValidationErrorFor('employee_number');

    $this->assertGuest();
});

it('refuses inactive account on web login', function () {
    authUser(['is_active' => false]);

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
    ])
        ->assertStatus(422)
        ->assertJsonValidationErrorFor('employee_number');

    $this->assertGuest();
});

it('refuses password login for anyone but the super admin under UMIS or IAM', function (string $provider) {
    config(['services.auth_provider' => $provider]);
    authUser([], 'Case Manager');

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
    ])
        ->assertStatus(422)
        ->assertJsonValidationErrorFor('employee_number');

    $this->postJson('/api/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
        'device_name' => 'test',
    ])->assertStatus(422);

    $this->assertGuest();
})->with(['umis', 'iam']);

it('lets the super admin use password login under every provider', function (string $provider) {
    config(['services.auth_provider' => $provider]);
    $user = authUser();

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
    ])->assertOk();

    $this->assertAuthenticatedAs($user);
})->with(['umis', 'iam', 'local']);

it('no longer opens password login to every role just for the local environment', function () {
    config(['services.auth_provider' => 'umis']);
    authUser([], 'Case Manager');
    // Outside `testing` the CSRF check switches back on; it is not what this test is about.
    $this->app['env'] = 'local';
    $this->withoutMiddleware(ValidateCsrfToken::class);

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
    ])->assertStatus(422);

    $this->assertGuest();
});

it('lets any role use password login under the local provider', function () {
    config(['services.auth_provider' => 'local']);
    $user = authUser([], 'Case Manager');

    $this->postJson('/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
    ])->assertOk();

    $this->assertAuthenticatedAs($user);
});

it('lets any role get an API token under the local provider', function () {
    config(['services.auth_provider' => 'local']);
    authUser([], 'Case Manager');

    $this->postJson('/api/login', [
        'employee_number' => 100001,
        'password' => 'secret-pass',
        'device_name' => 'test',
    ])->assertOk()->assertJsonStructure(['token']);
});

it('logs out web session', function () {
    $user = authUser();

    $this->actingAs($user)
        ->postJson('/logout')
        ->assertOk()
        ->assertJsonPath('redirect', null);

    $this->assertGuest();
});

it('returns the authenticated user from /api/user with a session', function () {
    $user = authUser();

    $this->actingAs($user, 'web')
        ->getJson('/api/user')
        ->assertOk()
        ->assertJsonPath('employee_number', 100001);
});

it('returns the current user with roles and permissions from /api/me with a session', function () {
    $this->seed(RolesAndPermissionsSeeder::class);

    $user = authUser([], 'Supervisor');

    $response = $this->actingAs($user, 'web')
        ->getJson('/api/me')
        ->assertOk()
        ->assertJsonPath('data.employee_number', 100001)
        ->assertJsonPath('data.roles', ['Supervisor']);

    expect($response->json('data.permissions'))->not->toBeEmpty();
});

it('rejects /api/me when unauthenticated', function () {
    $this->getJson('/api/me')->assertUnauthorized();
});
