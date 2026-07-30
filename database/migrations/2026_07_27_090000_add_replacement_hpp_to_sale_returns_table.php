<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // HPP barang pengganti dibekukan saat retur dicatat — sama seperti sale_items.hpp_unit.
        // Tanpa ini, nilai barang pengganti yang keluar dari stok harus dihitung ulang dengan
        // avgCost() terkini, dan HPP periode lalu ikut bergeser tiap kali biaya berubah.
        Schema::table('sale_returns', function (Blueprint $table) {
            $table->decimal('replacement_hpp_unit', 15, 2)->nullable()->after('replacement_sell_unit_price');
        });
    }

    public function down(): void
    {
        Schema::table('sale_returns', function (Blueprint $table) {
            $table->dropColumn('replacement_hpp_unit');
        });
    }
};
