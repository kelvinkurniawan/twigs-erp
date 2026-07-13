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
            $table->foreignId('production_vendor_id')->nullable()->after('user_id')->constrained()->nullOnDelete();
            $table->timestamp('completed_at')->nullable()->after('date');
            $table->enum('status', ['in_progress', 'completed', 'cancelled'])->default('completed')->after('completed_at');
        });

        // backfill: productions created before this migration already counted toward finished-good stock, so
        // mark them completed (with completed_at = their production date) to preserve existing stock figures.
        DB::statement("UPDATE productions SET completed_at = date WHERE status = 'completed'");

        Schema::table('productions', function (Blueprint $table) {
            $table->enum('status', ['in_progress', 'completed', 'cancelled'])->default('in_progress')->change();
        });
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->dropColumn('completed_at');
            $table->dropConstrainedForeignId('production_vendor_id');
        });
    }
};
