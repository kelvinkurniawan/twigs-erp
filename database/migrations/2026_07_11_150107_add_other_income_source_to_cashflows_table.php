<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->enum('source', ['capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale', 'other_income'])->default('other')->change();
        });
    }

    public function down(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->enum('source', ['capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale'])->default('other')->change();
        });
    }
};
