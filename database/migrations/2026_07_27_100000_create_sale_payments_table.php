<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bank_account_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            $table->date('paid_at');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::table('cashflows', function (Blueprint $table) {
            $table->foreignId('sale_payment_id')->nullable()->after('sale_id')->constrained()->cascadeOnDelete();
        });

        // Backfill: sebelum ada piutang, setiap penjualan dianggap lunas seketika dan punya satu
        // cashflow senilai sell_total - fee_total. Cashflow itu dipertahankan apa adanya, cuma
        // sekarang digantung ke baris pembayaran supaya semua penjualan punya bentuk yang sama.
        DB::table('sales')->orderBy('id')->chunkById(200, function ($sales) {
            foreach ($sales as $sale) {
                $paymentId = DB::table('sale_payments')->insertGetId([
                    'sale_id' => $sale->id,
                    'bank_account_id' => $sale->bank_account_id,
                    'amount' => (float) $sale->sell_total - (float) $sale->fee_total,
                    'paid_at' => $sale->date,
                    'notes' => null,
                    'created_at' => $sale->created_at,
                    'updated_at' => $sale->updated_at,
                ]);

                DB::table('cashflows')
                    ->where('sale_id', $sale->id)
                    ->update(['sale_payment_id' => $paymentId]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('cashflows', function (Blueprint $table) {
            $table->dropConstrainedForeignId('sale_payment_id');
        });

        Schema::dropIfExists('sale_payments');
    }
};
