<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dar_entries', function (Blueprint $table) {
            $table->id();
            // The worker whose Daily Accomplishment Report this line is on.
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            // Picked from the MSWD registry; a DAR never names a patient by free text.
            $table->foreignId('patient_id')->constrained('patients');
            // The queue visit this line was filed from. Not unique: a soft-deleted line
            // must not stop the visit being filed again. StoreDarEntryRequest allows one
            // live line per worker.
            $table->foreignId('service_visit_id')->nullable()->constrained('service_visits')->nullOnDelete();
            $table->date('entry_date');
            $table->time('served_time')->nullable();
            $table->string('activity', 40); // DarEntry::ACTIVITIES key
            // Pesos given or facilitated on this line (guarantee, assistance), typed by the
            // worker. Optional: most activities carry no amount.
            $table->decimal('amount', 12, 2)->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'entry_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dar_entries');
    }
};
