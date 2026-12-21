<?php

namespace Database\Seeders;

use App\Models\Role;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder implements Checkable
{
    /**
     * The all-powerful role. Protected from rename/deletion everywhere.
     */
    public const SUPER_ADMIN = 'Super Admin';

    /**
     * The super admin's stable code. Match on this, not the display name.
     */
    public const SUPER_ADMIN_CODE = 'super_admin';

    /**
     * Each default role's stable system code. Core roles are the ones listed here.
     *
     * @var array<string, string>
     */
    public const ROLE_CODES = [
        'Super Admin' => 'super_admin',
        'Admin' => 'admin',
        'Head' => 'head',
        'Supervisor' => 'supervisor',
        'Case Manager' => 'case_manager',
        'Processor' => 'processor',
    ];

    /**
     * The guard all RBAC data is stored under.
     *
     * Must be the User model's Eloquent guard (`web`) — NOT the request's
     * active guard. Under token auth the active guard is `sanctum`, which maps
     * to no model, so relying on config('auth.defaults.guard') during an
     * authenticated request would store roles/permissions under an unusable
     * guard. Pinning to `web` keeps every row consistent and resolvable.
     */
    public const GUARD = 'web';

    /**
     * The full permission catalog, grouped by aggregate.
     * Sub-records fold into their parent (patient ids/watchers/family
     * → patients; case activities/diagnostics/assessments/interventions/documents
     * → cases; assistance logs → assistance).
     *
     * @var list<string>
     */
    public const PERMISSIONS = [
        // Patients
        'patients.view',
        'patients.create',
        'patients.update',
        'patients.delete',
        'patients.merge',
        // Import a HIS patient into the registry (the header's Search or Import Patient).
        // Apart from patients.create so a read-only role can import without manual entry.
        'patients.import',
        // Hospital (HIS) patients — read-only browse of the emdPatients master
        'hospital-patients.view',
        // Cases
        'cases.view',
        'cases.create',
        'cases.update',
        'cases.delete',
        'cases.waive_watcher',
        'cases.finalize_social_case',
        // Patient assistance
        'assistance.view',
        'assistance.create',
        'assistance.update',
        'assistance.approve',
        // Unified Intake Sheet (ANNEX B) — a printable, not a record: this one
        // permission guards printing it and reading its print history.
        'intake.view',
        // Taking an Intake Assessment (UIS) for an encounter, without opening a case
        'intake.create',
        // Editing an intake the worker took (an SCSR still needs cases.update)
        'intake.update',
        // Socio-Economic profile (patient-level; independent of cases and the UIS)
        'socioeconomic.view',
        'socioeconomic.create',
        'socioeconomic.update',
        'socioeconomic.delete',
        // Patient guarantors per hospital encounter, with their assistance breakdown
        'guarantee.view',
        'guarantee.create',
        'guarantee.update',
        'guarantee.delete',
        // Signing off a guarantee at or above the approval threshold (Head, Supervisor)
        'guarantee.approve',
        // Audit trail
        'audit.view',
        'audit.view_protective',
        // Reports
        'reports.view',
        'reports.generate',
        // Daily Accomplishment Report: a worker's own log of patients served
        'dar.manage',
        // Turnaround time: timing patients in, starting and completing their service
        'queue.manage',
        // Taking over a visit another worker has in progress
        'queue.override',
        // Reference / lookup data
        'settings.manage',
        // In-app Library: modes of assistance and fund sources offered on the UIS
        'library.manage',
        // Access administration
        'users.view',
        'users.manage',
        'roles.manage',
        // Admin panel
        'panel.access',
    ];

    /**
     * Default roles mapped to their permissions.
     * Use ['*'] to grant every permission.
     *
     * @var array<string, list<string>>
     */
    public const ROLES = [
        // The superuser: every permission, plus the Gate::before bypass. The only role
        // that opens the /admin panel and manages users and roles.
        'Super Admin' => ['*'],
        // Every module of the client app, but none of the /admin panel (panel.access,
        // users.manage, roles.manage, settings.manage).
        'Admin' => [
            'patients.view', 'patients.create', 'patients.update', 'patients.delete', 'patients.merge', 'patients.import', 'hospital-patients.view',
            'cases.view', 'cases.create', 'cases.update', 'cases.delete', 'cases.waive_watcher', 'cases.finalize_social_case',
            'assistance.view', 'assistance.create', 'assistance.update', 'assistance.approve',
            'intake.view', 'intake.create', 'intake.update',
            'socioeconomic.view', 'socioeconomic.create', 'socioeconomic.update', 'socioeconomic.delete',
            'guarantee.view', 'guarantee.create', 'guarantee.update', 'guarantee.delete', 'guarantee.approve',
            'audit.view', 'audit.view_protective',
            'reports.view', 'reports.generate',
            'dar.manage', 'queue.manage', 'queue.override',
            'library.manage',
            'users.view',
        ],
        // Per-module roles: each one holds only its modules. Library, Audit, users/roles
        // and the /admin panel stay with Admin and Super Admin.
        'Head' => [
            'reports.view', 'reports.generate',
            'guarantee.view', 'guarantee.approve',
            // Sign-off authority
            'assistance.approve', 'cases.finalize_social_case', 'cases.waive_watcher',
        ],
        'Supervisor' => [
            // Patients
            'patients.view', 'patients.create', 'patients.update', 'patients.merge', 'patients.import', 'hospital-patients.view',
            'intake.view',
            'socioeconomic.view', 'socioeconomic.create', 'socioeconomic.update',
            'guarantee.view', 'guarantee.create', 'guarantee.update', 'guarantee.approve',
            // Queue, DAR, Reports
            'queue.manage',
            'queue.override',
            'dar.manage',
            'reports.view', 'reports.generate',
            // Sign-off authority
            'assistance.approve', 'cases.finalize_social_case', 'cases.waive_watcher',
        ],
        // Full CRUD on their modules; merge and sign-offs stay with Supervisor and Head.
        'Case Manager' => [
            // Patients
            'patients.view', 'patients.create', 'patients.update', 'patients.delete', 'patients.import', 'hospital-patients.view',
            'intake.view', 'intake.create', 'intake.update',
            'socioeconomic.view', 'socioeconomic.create', 'socioeconomic.update', 'socioeconomic.delete',
            'guarantee.view', 'guarantee.create', 'guarantee.update', 'guarantee.delete',
            // Cases
            'cases.view', 'cases.create', 'cases.update', 'cases.delete',
            'assistance.view', 'assistance.create', 'assistance.update',
            // Queue, DAR
            'queue.manage',
            'dar.manage',
        ],
        'Processor' => [
            // Patients
            'patients.view', 'patients.create', 'patients.update', 'patients.delete', 'patients.import', 'hospital-patients.view',
            'intake.view', 'intake.create', 'intake.update',
            'socioeconomic.view', 'socioeconomic.create', 'socioeconomic.update', 'socioeconomic.delete',
            'guarantee.view', 'guarantee.create', 'guarantee.update', 'guarantee.delete',
            // Queue, DAR
            'queue.manage',
            'dar.manage',
        ],
    ];

    /**
     * Give every default role exactly the permissions listed here, undoing any
     * edit made in /admin.
     */
    public function run(): void
    {
        $this->apply(reset: true);
    }

    /**
     * Add the permissions and roles that do not exist yet. A role that does exist
     * only gains the permissions that are new; its other grants are left alone.
     */
    public function fillMissing(): void
    {
        $this->apply(reset: false);
    }

    public function pending(): int
    {
        $roles = Role::query()
            ->where('guard_name', self::GUARD)
            ->whereIn('code', self::ROLE_CODES)
            ->count();

        return count($this->missingPermissions()) + count(self::ROLES) - $roles;
    }

    /**
     * Default roles whose grants differ from this file in a way fillMissing()
     * leaves alone.
     *
     * @return array<string, array{extra: list<string>, lacking: list<string>}> keyed by role name
     */
    public function drift(): array
    {
        // A permission not created yet is pending, not a difference.
        $notCreated = $this->missingPermissions();
        $drift = [];

        foreach (self::ROLES as $roleName => $permissions) {
            $role = Role::query()
                ->where('guard_name', self::GUARD)
                ->where('code', self::ROLE_CODES[$roleName])
                ->first();

            if ($role === null) {
                continue;
            }

            $held = $role->permissions()->pluck('name')->all();
            $listed = array_diff($this->grantFor($permissions), $notCreated);

            $extra = array_values(array_diff($held, $listed));
            $lacking = array_values(array_diff($listed, $held));

            if ($extra !== [] || $lacking !== []) {
                $drift[$role->name] = ['extra' => $extra, 'lacking' => $lacking];
            }
        }

        return $drift;
    }

    private function apply(bool $reset): void
    {
        // Reset the cached roles and permissions before (re)seeding.
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        DB::transaction(function () use ($reset) {
            $new = $this->missingPermissions();

            foreach (self::PERMISSIONS as $permission) {
                Permission::findOrCreate($permission, self::GUARD);
            }

            // Flush the registrar cache after creating permissions so the role
            // sync below reads them fresh. Necessary because DatabaseSeeder runs
            // with WithoutModelEvents, which suppresses the model events Spatie
            // would otherwise use to invalidate this cache.
            app(PermissionRegistrar::class)->forgetCachedPermissions();

            foreach (self::ROLES as $roleName => $permissions) {
                $code = self::ROLE_CODES[$roleName];

                // By code first: a role renamed in the app is still this role.
                $role = Role::query()->where('guard_name', self::GUARD)->where('code', $code)->first()
                    ?? Role::query()->where('guard_name', self::GUARD)->where('name', $roleName)->first();

                $created = $role === null;

                // The code is passed explicitly: with model events suppressed the Role
                // model's creating hook, which fills a missing code, does not run.
                $role ??= Role::query()->create(['name' => $roleName, 'guard_name' => self::GUARD, 'code' => $code]);

                if ($role->code !== $code) {
                    $role->forceFill(['code' => $code])->save();
                }

                $grant = $this->grantFor($permissions);

                if ($reset || $created) {
                    $role->syncPermissions($grant);
                } elseif ($added = array_values(array_intersect($grant, $new))) {
                    $role->givePermissionTo($added);
                }
            }
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    /** @return list<string> */
    private function missingPermissions(): array
    {
        $existing = Permission::query()->where('guard_name', self::GUARD)->pluck('name')->all();

        return array_values(array_diff(self::PERMISSIONS, $existing));
    }

    /**
     * @param  list<string>  $permissions  a ROLES entry
     * @return list<string>
     */
    private function grantFor(array $permissions): array
    {
        return $permissions === ['*'] ? self::PERMISSIONS : $permissions;
    }
}
