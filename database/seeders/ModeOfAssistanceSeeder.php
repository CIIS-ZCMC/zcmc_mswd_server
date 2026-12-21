<?php

namespace Database\Seeders;

use App\Models\ModeOfAssistance;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;

class ModeOfAssistanceSeeder extends Seeder implements Checkable
{
    /**
     * UIS §V modes of assistance, code => name. The codes are the values assessments
     * already store in `recommendation_mode`, so existing records stay valid.
     */
    public const MODES = [
        'financial_assistance' => 'Financial Assistance',
        'medical_assistance' => 'Medical Assistance',
        'counseling' => 'Counseling',
        'referral' => 'Referral',
        'hospital_discount' => 'Hospital Discount',
        'other' => 'Other',
    ];

    public function run(): void
    {
        $order = 0;

        foreach (self::MODES as $code => $name) {
            // withTrashed: a deleted row keeps its code (unique), so never re-create it.
            ModeOfAssistance::withTrashed()->firstOrCreate(
                ['code' => $code],
                ['name' => $name, 'sort_order' => ++$order],
            );
        }
    }

    public function pending(): int
    {
        return count(array_diff(array_keys(self::MODES), ModeOfAssistance::withTrashed()->pluck('code')->all()));
    }
}
