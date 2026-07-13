<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // biaya yang disepakati dengan vendor di awal — dipakai untuk hitung utang usaha
        // (agreed_vendor_cost - totalPaid()) di Neraca. Independen dari totalPaid() yang
        // tetap dipakai untuk HPP/costing barang jadi.
        Schema::table('productions', function (Blueprint $table) {
            $table->decimal('agreed_vendor_cost', 15, 2)->nullable()->after('material_cost_total');
        });
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->dropColumn('agreed_vendor_cost');
        });
    }
};
