<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('productions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bank_account_id')->constrained()->cascadeOnDelete();
            $table->foreignId('raw_material_id')->constrained()->cascadeOnDelete();
            $table->decimal('quantity_used', 15, 2);
            $table->foreignId('finished_good_id')->constrained()->cascadeOnDelete();
            $table->decimal('quantity_produced', 15, 2);
            $table->decimal('material_unit_cost', 15, 2);
            $table->decimal('material_cost_total', 15, 2);
            $table->decimal('production_cost_total', 15, 2);
            $table->decimal('cost_per_unit', 15, 2);
            $table->date('date');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('productions');
    }
};
