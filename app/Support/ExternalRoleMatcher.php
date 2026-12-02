<?php

namespace App\Support;

use App\Models\Role;
use Database\Seeders\RolesAndPermissionsSeeder;

/**
 * Turns role values sent by an outside sign-in (IAM, UMIS) into local role
 * names. A value matches a local role by its system code (`case_manager`,
 * or hyphenated `case-manager` / `super-admin`) first, then by name; the
 * role map can rename a value before matching. Values with no local role are
 * dropped rather than created.
 */
class ExternalRoleMatcher
{
    /**
     * @param  array<int, string>  $values
     * @param  array<string, string>  $roleMap  outside value => local code or name
     * @return array<int, string> local role names
     */
    public static function match(array $values, array $roleMap = [], bool $allowSuperAdmin = false): array
    {
        $query = Role::query()->where('guard_name', RolesAndPermissionsSeeder::GUARD);

        if (! $allowSuperAdmin) {
            $query->where('code', '!=', RolesAndPermissionsSeeder::SUPER_ADMIN_CODE);
        }

        $local = $query->get(['name', 'code']);

        $names = [];

        foreach ($values as $value) {
            $value = $roleMap[$value] ?? $value;
            $normalizedCode = str_replace('-', '_', strtolower($value));

            $match = $local->firstWhere('code', $value)
                ?? $local->firstWhere('code', $normalizedCode)
                ?? $local->firstWhere('name', $value);

            if ($match !== null) {
                $names[] = $match->name;
            }
        }

        return array_values(array_unique($names));
    }
}
