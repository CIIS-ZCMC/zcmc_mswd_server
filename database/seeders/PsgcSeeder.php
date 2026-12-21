<?php

namespace Database\Seeders;

use App\Services\PsgcCatalogService;
use Database\Seeders\Contracts\Checkable;
use Illuminate\Database\Seeder;

/**
 * PSGC areas for the address pickers, from database/data/psgc.json.gz. The same
 * load as `php artisan psgc:load`.
 */
class PsgcSeeder extends Seeder implements Checkable
{
    public function run(): void
    {
        app(PsgcCatalogService::class)->load();
    }

    public function pending(): int
    {
        return app(PsgcCatalogService::class)->pending();
    }
}
