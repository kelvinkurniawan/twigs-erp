<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE cashflows MODIFY source ENUM('capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale') NOT NULL DEFAULT 'other'");

        Schema::table('cashflows', function (Blueprint $table) {
            $table->foreignId('sale_id')->nullable()->after('production_id')->constrained()->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->dropConstrainedForeignId('sale_id');
        });

        DB::statement("ALTER TABLE cashflows MODIFY source ENUM('capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production') NOT NULL DEFAULT 'other'");
    }
};
