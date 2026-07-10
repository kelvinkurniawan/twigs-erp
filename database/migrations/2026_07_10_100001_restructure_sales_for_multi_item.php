<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropForeign(['finished_good_id']);
            $table->dropColumn(['finished_good_id', 'quantity', 'sell_unit_price', 'hpp_unit']);
        });

        Schema::create('sale_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained()->cascadeOnDelete();
            $table->foreignId('finished_good_id')->constrained()->cascadeOnDelete();
            $table->decimal('quantity', 15, 2);
            $table->decimal('sell_unit_price', 15, 2);
            $table->decimal('sell_total', 15, 2);
            $table->decimal('hpp_unit', 15, 2);
            $table->decimal('hpp_total', 15, 2);
            $table->decimal('margin_total', 15, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_items');

        Schema::table('sales', function (Blueprint $table) {
            $table->foreignId('finished_good_id')->nullable()->constrained()->cascadeOnDelete();
            $table->decimal('quantity', 15, 2)->nullable();
            $table->decimal('sell_unit_price', 15, 2)->nullable();
            $table->decimal('hpp_unit', 15, 2)->nullable();
        });
    }
};
