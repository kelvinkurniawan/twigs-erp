<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE cashflows MODIFY source ENUM('capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production') NOT NULL DEFAULT 'other'");

        Schema::table('cashflows', function (Blueprint $table) {
            $table->foreignId('raw_material_purchase_id')->nullable()->after('operational_category_id')->constrained()->cascadeOnDelete();
            $table->foreignId('finished_good_purchase_id')->nullable()->after('raw_material_purchase_id')->constrained()->cascadeOnDelete();
            $table->foreignId('production_id')->nullable()->after('finished_good_purchase_id')->constrained()->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->dropConstrainedForeignId('raw_material_purchase_id');
            $table->dropConstrainedForeignId('finished_good_purchase_id');
            $table->dropConstrainedForeignId('production_id');
        });

        DB::statement("ALTER TABLE cashflows MODIFY source ENUM('capital', 'operational', 'other') NOT NULL DEFAULT 'other'");
    }
};
