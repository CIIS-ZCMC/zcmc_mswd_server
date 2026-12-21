<?php

use App\Models\Guarantor;
use App\Models\ModeOfAssistance;
use App\Models\Patient;
use App\Models\Role;
use App\Models\User;
use App\Services\PsgcCatalogService;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\SuperAdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

uses(RefreshDatabase::class);

beforeEach(function () {
    // The real catalog is some 43,000 rows; PsgcCatalogTest covers loading it.
    $this->mock(PsgcCatalogService::class, function ($mock) {
        $mock->shouldReceive('pending')->andReturn(0);
        $mock->shouldReceive('load')->andReturn(['loaded' => 0, 'retired' => 0]);
    });
});

/** Run `mss:seed` and return what it printed. */
function seedApp(array $options = []): string
{
    expect(Artisan::call('mss:seed', $options))->toBe(0);

    return Artisan::output();
}

function roleByCode(string $code): Role
{
    app(PermissionRegistrar::class)->forgetCachedPermissions();

    return Role::where('code', $code)->firstOrFail();
}

function superAdmins(): int
{
    return User::whereHas('roles', fn ($q) => $q->where('code', RolesAndPermissionsSeeder::SUPER_ADMIN_CODE))->count();
}

it('seeds a new database and then finds everything already there', function () {
    seedApp();

    $admin = User::where('email', SuperAdminSeeder::EMAIL)->firstOrFail();

    expect(Role::count())->toBe(6)
        ->and(Guarantor::count())->toBe(3)
        ->and($admin->hasRole(RolesAndPermissionsSeeder::SUPER_ADMIN))->toBeTrue()
        ->and($admin->employee_id)->toBeNull()
        ->and($admin->role)->toBe(RolesAndPermissionsSeeder::SUPER_ADMIN)
        ->and(Hash::check('P@$$w0rd', $admin->password))->toBeTrue();

    $output = seedApp();

    expect($output)->toContain('Already seeded')
        ->not->toContain('Seeded ')
        ->not->toContain('Skipped')
        ->not->toContain('Differs')
        ->and(User::count())->toBe(1)
        ->and(Guarantor::count())->toBe(3);
});

it('writes nothing on a dry run', function () {
    $output = seedApp(['--dry-run' => true]);

    expect($output)->toContain('Missing ')
        ->and(Role::count())->toBe(0)
        ->and(Permission::count())->toBe(0)
        ->and(Guarantor::count())->toBe(0)
        ->and(User::count())->toBe(0);
});

it('keeps an edited role and reports it until --reseed', function () {
    seedApp();
    roleByCode('processor')->givePermissionTo('patients.merge');
    roleByCode('processor')->revokePermissionTo('dar.manage');

    $output = seedApp();

    expect($output)->toContain('Differs from code')
        ->toContain('Processor: also has patients.merge; lacks dar.manage')
        ->and(roleByCode('processor')->hasPermissionTo('patients.merge'))->toBeTrue()
        ->and(roleByCode('processor')->hasPermissionTo('dar.manage'))->toBeFalse();

    seedApp(['--reseed' => true]);

    expect(roleByCode('processor')->hasPermissionTo('patients.merge'))->toBeFalse()
        ->and(roleByCode('processor')->hasPermissionTo('dar.manage'))->toBeTrue();
});

it('adds a new permission to its roles without undoing other edits', function () {
    seedApp();
    roleByCode('processor')->givePermissionTo('patients.merge');

    // As if `queue.override` had just been added to the seeder.
    Permission::where('name', 'queue.override')->firstOrFail()->delete();

    $output = seedApp();

    expect($output)->toContain('Seeded 1')
        ->and(roleByCode('supervisor')->hasPermissionTo('queue.override'))->toBeTrue()
        ->and(roleByCode('admin')->hasPermissionTo('queue.override'))->toBeTrue()
        ->and(roleByCode('processor')->hasPermissionTo('queue.override'))->toBeFalse()
        ->and(roleByCode('processor')->hasPermissionTo('patients.merge'))->toBeTrue();
});

it('copes with a renamed role and with deleted Library entries', function () {
    seedApp();
    roleByCode('case_manager')->update(['name' => 'Medical Social Worker']);
    ModeOfAssistance::where('code', 'referral')->firstOrFail()->delete();
    Guarantor::where('name', 'PCSO')->firstOrFail()->delete();

    seedApp();
    seedApp(['--reseed' => true]);

    expect(Role::count())->toBe(6)
        ->and(roleByCode('case_manager')->name)->toBe('Medical Social Worker')
        ->and(ModeOfAssistance::where('code', 'referral')->exists())->toBeFalse()
        ->and(Guarantor::where('name', 'PCSO')->exists())->toBeFalse();
});

it('does not bring back a renamed guarantor', function () {
    seedApp();
    Guarantor::where('name', 'PCSO')->firstOrFail()->update(['name' => 'PCSO Zamboanga']);

    seedApp();

    expect(Guarantor::where('name', 'PCSO')->exists())->toBeFalse();
});

it('creates no Super Admin in production until a password is set', function () {
    $this->app['env'] = 'production';

    $output = seedApp();

    expect($output)->toContain('set SUPER_ADMIN_PASSWORD')
        ->toContain('Skipped')
        ->and(User::count())->toBe(0);

    config(['mss.super_admin_password' => 'a-real-secret']);
    seedApp();

    expect(superAdmins())->toBe(1)
        ->and(Hash::check('a-real-secret', User::firstOrFail()->password))->toBeTrue();
});

it('leaves an account that already uses the admin email alone', function () {
    $someone = User::factory()->create(['email' => SuperAdminSeeder::EMAIL, 'employee_name' => 'Someone Else']);

    $output = seedApp();

    expect($output)->toContain('belongs to another account')
        ->and(superAdmins())->toBe(0)
        ->and($someone->fresh()->employee_name)->toBe('Someone Else');
});

it('adds dummy staff and sample patients only when asked', function () {
    seedApp();

    expect(User::count())->toBe(1)->and(Patient::count())->toBe(0);

    seedApp(['--staff' => true, '--sample' => true]);
    $users = User::count();
    $patients = Patient::count();

    expect($users)->toBeGreaterThan(1)->and($patients)->toBe(5);

    $output = seedApp(['--staff' => true, '--sample' => true]);

    expect($output)->not->toContain('Seeded ')
        ->and(User::count())->toBe($users)
        ->and(Patient::count())->toBe($patients);
});

it('refuses dummy data in production', function () {
    $this->app['env'] = 'production';

    $output = seedApp(['--staff' => true, '--sample' => true]);

    expect($output)->toContain('not for production')
        ->and(User::count())->toBe(0)
        ->and(Patient::count())->toBe(0);
});
