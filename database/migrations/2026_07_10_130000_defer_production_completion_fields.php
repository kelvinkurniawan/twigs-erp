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
        });

        DB::statement('ALTER TABLE productions MODIFY bank_account_id BIGINT UNSIGNED NULL');
        DB::statement('ALTER TABLE productions MODIFY quantity_produced DECIMAL(15,2) NULL');
        DB::statement('ALTER TABLE productions MODIFY production_cost_total DECIMAL(15,2) NULL');
        DB::statement('ALTER TABLE productions MODIFY cost_per_unit DECIMAL(15,2) NULL');

        // backfill: productions already completed before this migration were paid at creation time
        DB::statement("UPDATE productions SET paid_at = completed_at WHERE status = 'completed'");
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->dropColumn('paid_at');
        });

        DB::statement('ALTER TABLE productions MODIFY bank_account_id BIGINT UNSIGNED NOT NULL');
        DB::statement('ALTER TABLE productions MODIFY quantity_produced DECIMAL(15,2) NOT NULL');
        DB::statement('ALTER TABLE productions MODIFY production_cost_total DECIMAL(15,2) NOT NULL');
        DB::statement('ALTER TABLE productions MODIFY cost_per_unit DECIMAL(15,2) NOT NULL');
    }
};
