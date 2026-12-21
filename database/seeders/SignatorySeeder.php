<?php

namespace Database\Seeders;

use App\Models\Signatory;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class SignatorySeeder extends Seeder implements Checkable
{
    /** The officers in office when each printable was added, by signatory role. */
    private const OFFICERS = [
        'allied_health_chief' => [
            'name' => 'DR. JAIME KRISTOFFER T. PUNZALAN, MPH',
            'title' => "OIC Designate - Chief of Allied Health\nProfessional Services",
        ],
        'mswd_head' => [
            'name' => 'CRISELDA A. PALOMO, RSW',
            'title' => 'Head of the Medical Social Work Department',
            'license_no' => '0010989',
        ],
    ];

    /**
     * A role is seeded only when it has nobody yet, so a Library edit is never
     * overwritten.
     */
    public function run(): void
    {
        // The column arrives in a later migration than the table.
        $hasLicense = Schema::hasColumn('signatories', 'license_no');

        foreach (self::OFFICERS as $role => $attributes) {
            if (isset($attributes['license_no']) && ! $hasLicense) {
                continue;
            }

            if (Signatory::withTrashed()->where('role', $role)->exists()) {
                continue;
            }

            Signatory::create([...$attributes, 'role' => $role, 'is_active' => true]);
        }
    }

    public function pending(): int
    {
        return count(array_diff(array_keys(self::OFFICERS), Signatory::withTrashed()->pluck('role')->all()));
    }
}
