<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * The first Super Admin, who signs in with the employee number below. Needs the
 * roles to exist. No factory: Faker is not installed in production.
 */
class SuperAdminSeeder extends Seeder implements Checkable
{
    public const EMAIL = 'zcmc@admin.com';

    public const EMPLOYEE_NUMBER = 2023060551;

    /** Used outside production when SUPER_ADMIN_PASSWORD is not set. */
    private const DEVELOPMENT_PASSWORD = 'P@$$w0rd';

    public function run(): void
    {
        if ($this->pending() === 0) {
            return;
        }

        if (User::where('email', self::EMAIL)->orWhere('employee_number', self::EMPLOYEE_NUMBER)->exists()) {
            $this->command?->warn('No Super Admin created: '.self::EMAIL.' or employee number '.self::EMPLOYEE_NUMBER.' belongs to another account.');

            return;
        }

        $password = config('mss.super_admin_password')
            ?: (app()->isProduction() ? null : self::DEVELOPMENT_PASSWORD);

        if ($password === null) {
            $this->command?->warn('No Super Admin created: set SUPER_ADMIN_PASSWORD and seed again.');

            return;
        }

        // No employee_id: UMIS sign-in finds a person by it.
        $admin = new User;
        $admin->forceFill([
            'employee_number' => self::EMPLOYEE_NUMBER,
            'employee_name' => 'Admin University',
            'email' => self::EMAIL,
            'password' => Hash::make($password),
            'is_active' => true,
            'synced_at' => now(),
        ])->save();

        $admin->assignRole(
            Role::query()
                ->where('guard_name', RolesAndPermissionsSeeder::GUARD)
                ->where('code', RolesAndPermissionsSeeder::SUPER_ADMIN_CODE)
                ->firstOrFail(),
        );
        $admin->syncRoleCache();
    }

    /** Seeded once anyone holds the role, whoever they are. */
    public function pending(): int
    {
        $exists = User::query()
            ->whereHas('roles', fn ($query) => $query->where('code', RolesAndPermissionsSeeder::SUPER_ADMIN_CODE))
            ->exists();

        return $exists ? 0 : 1;
    }
}
