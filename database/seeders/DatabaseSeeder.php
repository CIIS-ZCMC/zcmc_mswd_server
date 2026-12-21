<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * What every database needs, in order, as label => seeder. `mss:seed` runs
     * the same list, skipping what is already there.
     */
    public const STEPS = [
        'Roles and permissions' => RolesAndPermissionsSeeder::class,
        'Watcher relationships' => WatcherRelationshipTypeSeeder::class,
        'Guarantors' => GuarantorSeeder::class,
        'Modes of assistance' => ModeOfAssistanceSeeder::class,
        'Fund sources' => FundSourceSeeder::class,
        'Document types' => DocumentTypeSeeder::class,
        'Types of assistance' => AssistantTypeSeeder::class,
        'Signatories' => SignatorySeeder::class,
        'Turnaround targets' => TurnaroundTargetSeeder::class,
        'PSGC areas' => PsgcSeeder::class,
        'Super Admin' => SuperAdminSeeder::class,
    ];

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        foreach (self::STEPS as $seeder) {
            $this->call($seeder);
        }

        // $this->call(SamplePatientSeeder::class);

        // Dummy Processor, Case Manager and Supervisor accounts.
        // $this->call(StaffAccountSeeder::class);
    }
}
