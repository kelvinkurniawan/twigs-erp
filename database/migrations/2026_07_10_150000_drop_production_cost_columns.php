<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // biaya produksi kini selalu diturunkan dari total production_payments — tidak lagi disimpan manual.
        Schema::table('productions', function (Blueprint $table) {
            $table->dropColumn(['production_cost_total', 'cost_per_unit']);
        });
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->decimal('production_cost_total', 15, 2)->nullable()->after('material_cost_total');
            $table->decimal('cost_per_unit', 15, 2)->nullable()->after('production_cost_total');
        });
    }
};
