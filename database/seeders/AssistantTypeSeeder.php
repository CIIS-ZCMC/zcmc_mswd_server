<?php

namespace Database\Seeders;

use App\Models\AssistantType;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;

class AssistantTypeSeeder extends Seeder implements Checkable
{
    /** Types of Assistance, code => [name, category]. */
    public const TYPES = [
        'medicines' => ['Medicines', 'medical'],
        'hospital_bills' => ['Hospital Bills', 'medical'],
        'laboratory' => ['Laboratory', 'medical'],
        'xray_ultrasound_diagnostics' => ['X-ray/Ultrasound/2D Echo/CT Scan/MRI', 'medical'],
        'supplies' => ['Supplies', 'medical'],
        'hemodialysis' => ['Hemodialysis', 'medical'],
        'rehab' => ['Rehab', 'medical'],
        'ecg' => ['ECG', 'medical'],
    ];

    public function run(): void
    {
        foreach (self::TYPES as $code => [$name, $category]) {
            // withTrashed: a deleted type keeps its code, so never re-create it.
            AssistantType::withTrashed()->firstOrCreate(
                ['code' => $code],
                ['name' => $name, 'category' => $category],
            );
        }
    }

    public function pending(): int
    {
        return count(array_diff(array_keys(self::TYPES), AssistantType::withTrashed()->pluck('code')->all()));
    }
}
