<?php

namespace Database\Seeders;

use App\Models\WatcherRelationshipType;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;

class WatcherRelationshipTypeSeeder extends Seeder implements Checkable
{
    /** Watcher relationships, code => name. */
    public const TYPES = [
        'spouse' => 'Spouse',
        'parent' => 'Parent',
        'child' => 'Child',
        'sibling' => 'Sibling',
        'grandparent' => 'Grandparent',
        'grandchild' => 'Grandchild',
        'relative' => 'Relative',
        'guardian' => 'Guardian',
        'friend' => 'Friend',
        'neighbor' => 'Neighbor',
        'employer' => 'Employer',
        'barangay_official' => 'Barangay Official',
        'other' => 'Other',
    ];

    public function run(): void
    {
        foreach (self::TYPES as $code => $name) {
            // withTrashed: a deleted row keeps its code (unique), so never re-create it.
            WatcherRelationshipType::withTrashed()->firstOrCreate(['code' => $code], ['name' => $name]);
        }
    }

    public function pending(): int
    {
        return count(array_diff(array_keys(self::TYPES), WatcherRelationshipType::withTrashed()->pluck('code')->all()));
    }
}
