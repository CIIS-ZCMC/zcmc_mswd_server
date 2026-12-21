<?php

namespace Database\Seeders\Contracts;

/**
 * A seeder that can tell whether the database already holds what it adds, so
 * `mss:seed` can skip it.
 */
interface Checkable
{
    /** How many entries run() has still to add or fix; 0 means already seeded. */
    public function pending(): int;
}
