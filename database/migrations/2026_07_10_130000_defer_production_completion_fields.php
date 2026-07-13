<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->timestamp('paid_at')->nullable()->after('completed_at');
            $table->unsignedBigInteger('bank_account_id')->nullable()->change();
            $table->decimal('quantity_produced', 15, 2)->nullable()->change();
            $table->decimal('production_cost_total', 15, 2)->nullable()->change();
            $table->decimal('cost_per_unit', 15, 2)->nullable()->change();
        });

        // backfill: productions already completed before this migration were paid at creation time
        DB::statement("UPDATE productions SET paid_at = completed_at WHERE status = 'completed'");
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->dropColumn('paid_at');
            $table->unsignedBigInteger('bank_account_id')->nullable(false)->change();
            $table->decimal('quantity_produced', 15, 2)->nullable(false)->change();
            $table->decimal('production_cost_total', 15, 2)->nullable(false)->change();
            $table->decimal('cost_per_unit', 15, 2)->nullable(false)->change();
        });
    }
};
