<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->enum('source', ['capital', 'operational', 'other'])->default('other')->after('type');
            $table->foreignId('business_capital_id')->nullable()->after('bank_account_id')->constrained()->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->dropConstrainedForeignId('business_capital_id');
            $table->dropColumn('source');
        });
    }
};
