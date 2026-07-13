<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->enum('source', ['capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale', 'other_income', 'sale_return'])->default('other')->change();
            $table->foreignId('sale_return_id')->nullable()->after('sale_id')->constrained()->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->dropConstrainedForeignId('sale_return_id');
            $table->enum('source', ['capital', 'operational', 'other', 'raw_material_purchase', 'finished_goods_purchase', 'production', 'sale', 'other_income'])->default('other')->change();
        });
    }
};
