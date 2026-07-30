<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Satu kali penerimaan uang atas sebuah penjualan. Penjualan tunai punya satu baris senilai
 * penuh; penjualan kredit punya nol atau beberapa baris cicilan. Tidak punya user_id —
 * kepemilikan ikut parent-nya, sama seperti ProductionPayment.
 */
class SalePayment extends Model
{
    protected $fillable = ['sale_id', 'bank_account_id', 'amount', 'paid_at', 'notes'];

    protected $casts = [
        'paid_at' => 'date',
        'amount' => 'decimal:2',
    ];

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function cashflow(): HasOne
    {
        return $this->hasOne(Cashflow::class);
    }
}
