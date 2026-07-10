<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bank_account_id')->constrained()->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('sales_channel_id')->constrained()->cascadeOnDelete();
            $table->foreignId('finished_good_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->decimal('quantity', 15, 2);
            $table->decimal('sell_unit_price', 15, 2);
            $table->decimal('sell_total', 15, 2);
            $table->decimal('hpp_unit', 15, 2);
            $table->decimal('hpp_total', 15, 2);
            $table->decimal('margin_total', 15, 2);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};
