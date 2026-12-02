<?php

namespace App\Providers;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use RuntimeException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

        // Super admin bypasses every gate/permission check. Returning null (not
        // false) for everyone else lets normal permission resolution proceed.
        Gate::before(function (User $user, string $ability): ?bool {
            return $user->hasRoleCode(RolesAndPermissionsSeeder::SUPER_ADMIN_CODE) ? true : null;
        });

        // Hard guard: the super-admin role can never be deleted, from any
        // surface (panel, API, tinker). The RoleService enforces this for the
        // HTTP layer; this model event covers every other path.
        Role::deleting(function (Role $role): void {
            if ($role->isSuperAdmin()) {
                throw new RuntimeException('The super administrator role cannot be deleted.');
            }
        });
    }
}
