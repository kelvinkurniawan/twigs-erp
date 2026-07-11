<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE cashflows MODIFY source ENUM('capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale', 'other_income') NOT NULL DEFAULT 'other'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE cashflows MODIFY source ENUM('capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale') NOT NULL DEFAULT 'other'");
    }
};
