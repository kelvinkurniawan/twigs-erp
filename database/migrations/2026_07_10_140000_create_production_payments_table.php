<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('production_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('production_id')->constrained()->cascadeOnDelete();
            $table->foreignId('bank_account_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            $table->date('paid_at');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::table('cashflows', function (Blueprint $table) {
            $table->foreignId('production_payment_id')->nullable()->after('production_id')->constrained()->cascadeOnDelete();
        });

        // backfill: productions already paid in full (single-payment model) become the first
        // installment on the new production_payments table, keeping the existing cashflow row intact.
        $paidProductions = DB::table('productions')->whereNotNull('paid_at')->get();

        foreach ($paidProductions as $production) {
            $paymentId = DB::table('production_payments')->insertGetId([
                'production_id' => $production->id,
                'bank_account_id' => $production->bank_account_id,
                'amount' => $production->production_cost_total,
                'paid_at' => $production->paid_at,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('cashflows')
                ->where('production_id', $production->id)
                ->update(['production_payment_id' => $paymentId]);
        }

        Schema::table('productions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('bank_account_id');
            $table->dropColumn('paid_at');
        });
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->foreignId('bank_account_id')->nullable()->after('production_vendor_id')->constrained()->nullOnDelete();
            $table->timestamp('paid_at')->nullable()->after('completed_at');
        });

        foreach (DB::table('production_payments')->orderBy('id')->get() as $payment) {
            DB::table('productions')->where('id', $payment->production_id)->update([
                'bank_account_id' => $payment->bank_account_id,
                'paid_at' => $payment->paid_at,
            ]);
        }

        Schema::table('cashflows', function (Blueprint $table) {
            $table->dropConstrainedForeignId('production_payment_id');
        });

        Schema::dropIfExists('production_payments');
    }
};
