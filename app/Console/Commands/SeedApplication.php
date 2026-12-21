<?php

namespace App\Console\Commands;

use Database\Seeders\Contracts\Checkable;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\SamplePatientSeeder;
use Database\Seeders\StaffAccountSeeder;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;

/**
 * `db:seed` that looks first: each step is skipped when the database already has
 * what it adds, so it is safe on every deploy.
 */
class SeedApplication extends Command
{
    protected $signature = 'mss:seed
        {--dry-run : Report what is missing without writing anything}
        {--reseed : Run every step again; also resets the default roles to the code}
        {--staff : Also create the dummy staff accounts (not in production)}
        {--sample : Also create the sample patients (not in production)}';

    protected $description = 'Seed whatever reference data and accounts are missing';

    public function handle(): int
    {
        if ($this->option('dry-run')) {
            $this->comment('Dry run: nothing will be written.');
        }

        foreach (DatabaseSeeder::STEPS as $label => $class) {
            $this->step($label, $class);
        }

        $optional = [
            'staff' => ['Dummy staff accounts', StaffAccountSeeder::class],
            'sample' => ['Sample patients', SamplePatientSeeder::class],
        ];

        foreach ($optional as $option => [$label, $class]) {
            if (! $this->option($option)) {
                continue;
            }

            if ($this->laravel->isProduction()) {
                $this->components->twoColumnDetail($label, '<fg=yellow>Skipped: not for production</>');

                continue;
            }

            $this->step($label, $class);
        }

        return self::SUCCESS;
    }

    /** @param class-string<Seeder&Checkable> $class */
    private function step(string $label, string $class): void
    {
        $seeder = $this->laravel->make($class)->setContainer($this->laravel)->setCommand($this);
        $pending = $seeder->pending();
        $reseed = (bool) $this->option('reseed');
        $dryRun = (bool) $this->option('dry-run');

        if (! $dryRun && ($pending > 0 || $reseed)) {
            Model::unguarded(fn () => $seeder instanceof RolesAndPermissionsSeeder && ! $reseed
                ? $seeder->fillMissing()
                : $seeder->__invoke());
        }

        $drift = $seeder instanceof RolesAndPermissionsSeeder ? $seeder->drift() : [];

        $status = match (true) {
            $dryRun && $reseed => '<fg=yellow>Would reseed</>',
            $dryRun && $pending > 0 => '<fg=yellow>Missing '.number_format($pending).'</>',
            // The seeder declined, and has said why.
            ! $dryRun && $pending > 0 && $seeder->pending() > 0 => '<fg=yellow>Skipped</>',
            ! $dryRun && $reseed => '<fg=green>Reseeded</>',
            ! $dryRun && $pending > 0 => '<fg=green>Seeded '.number_format($pending).'</>',
            $drift !== [] => '<fg=yellow>Differs from code</>',
            default => '<fg=gray>Already seeded</>',
        };

        $this->components->twoColumnDetail($label, $status);
        $this->reportDrift($drift);
    }

    /** @param array<string, array{extra: list<string>, lacking: list<string>}> $drift */
    private function reportDrift(array $drift): void
    {
        if ($drift === []) {
            return;
        }

        foreach ($drift as $role => ['extra' => $extra, 'lacking' => $lacking]) {
            $differences = array_filter([
                $extra === [] ? null : 'also has '.implode(', ', $extra),
                $lacking === [] ? null : 'lacks '.implode(', ', $lacking),
            ]);

            $this->line("  {$role}: ".implode('; ', $differences));
        }

        $this->line('  Left as they are. --reseed resets them to the code.');
    }
}
