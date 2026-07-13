<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_returns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sale_item_id')->constrained()->cascadeOnDelete();
            $table->decimal('returned_quantity', 15, 2);
            $table->foreignId('replacement_finished_good_id')->nullable()->constrained('finished_goods')->cascadeOnDelete();
            $table->decimal('replacement_quantity', 15, 2)->nullable();
            $table->decimal('replacement_sell_unit_price', 15, 2)->nullable();
            $table->decimal('price_difference', 15, 2);
            $table->foreignId('bank_account_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->string('reason', 255)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_returns');
    }
};
