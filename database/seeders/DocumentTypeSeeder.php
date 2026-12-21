<?php

namespace Database\Seeders;

use App\Models\DocumentType;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;

class DocumentTypeSeeder extends Seeder implements Checkable
{
    /** The type the finalized social case study PDFs are filed under. */
    public const SOCIAL_CASE_STUDY = 'Social Case Study Report';

    /** The requirements MSWD files for a patient, in dropdown order. */
    public const TYPES = [
        'Barangay Certificate of Indigency',
        'Valid ID',
        'Medical Abstract',
        'Prescription',
        'Quotation / Bill',
        self::SOCIAL_CASE_STUDY,
        'Others',
    ];

    public function run(): void
    {
        foreach (self::TYPES as $index => $name) {
            // withTrashed: a type staff deleted is not re-created on the next seed.
            DocumentType::withTrashed()->firstOrCreate(['name' => $name], ['sort_order' => $index + 1]);
        }
    }

    /**
     * Seeded once the list has anything in it: matching by name would bring back
     * a type staff renamed.
     */
    public function pending(): int
    {
        return DocumentType::withTrashed()->exists() ? 0 : count(self::TYPES);
    }
}
