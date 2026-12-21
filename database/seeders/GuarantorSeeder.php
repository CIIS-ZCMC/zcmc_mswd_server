<?php

namespace Database\Seeders;

use App\Models\Guarantor;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;

class GuarantorSeeder extends Seeder implements Checkable
{
    public const NAMES = ['MAIFIP', 'PCSO', 'DSWD'];

    public function run(): void
    {
        // The guarantors table has no code column, so the name is the natural key.
        foreach (self::NAMES as $name) {
            // withTrashed: a guarantor staff deleted is not re-created on the next seed.
            Guarantor::withTrashed()->firstOrCreate(['name' => $name]);
        }
    }

    /**
     * Seeded once the list has anything in it: matching by name would bring back
     * a guarantor staff renamed.
     */
    public function pending(): int
    {
        return Guarantor::withTrashed()->exists() ? 0 : count(self::NAMES);
    }
}
