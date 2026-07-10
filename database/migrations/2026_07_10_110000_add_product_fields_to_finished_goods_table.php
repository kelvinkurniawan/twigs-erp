<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('finished_goods', function (Blueprint $table) {
            $table->string('sku')->nullable()->after('name');
            $table->string('barcode')->nullable()->after('sku');
            $table->string('category')->nullable()->after('barcode');
            $table->decimal('min_stock', 15, 2)->nullable()->after('sell_price');
            $table->boolean('is_active')->default(true)->after('min_stock');
            $table->string('photo_path')->nullable()->after('is_active');

            $table->unique(['user_id', 'sku']);
        });
    }

    public function down(): void
    {
        Schema::table('finished_goods', function (Blueprint $table) {
            $table->dropUnique(['user_id', 'sku']);
            $table->dropColumn(['sku', 'barcode', 'category', 'min_stock', 'is_active', 'photo_path']);
        });
    }
};
