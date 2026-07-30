<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Sale extends Model
{
    use BelongsToUser;

    protected $fillable = [
        'user_id', 'bank_account_id', 'customer_id', 'sales_channel_id',
        'date', 'sell_total', 'hpp_total', 'fee_total', 'margin_total', 'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'sell_total' => 'decimal:2',
        'hpp_total' => 'decimal:2',
        'fee_total' => 'decimal:2',
        'margin_total' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function salesChannel(): BelongsTo
    {
        return $this->belongsTo(SalesChannel::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(SalePayment::class);
    }

    /**
     * ponytail: relasi legacy — cashflow sekarang digantung ke sale_payments. Dipertahankan
     * karena kolom cashflows.sale_id masih terisi dan berguna untuk menelusuri asal transaksi.
     */
    public function cashflow(): HasOne
    {
        return $this->hasOne(Cashflow::class);
    }

    /**
     * Nilai yang harus diterima dari penjualan ini. Fee channel dipotong di muka karena
     * marketplace memang mencairkan sudah bersih.
     */
    public function receivableTotal(): float
    {
        return (float) $this->sell_total - (float) $this->fee_total;
    }

    /**
     * Pakai relasi/agregat yang sudah dimuat kalau ada, supaya listing tidak query per baris.
     */
    public function totalPaid(): float
    {
        if ($this->relationLoaded('payments')) {
            return (float) $this->payments->sum('amount');
        }

        if (array_key_exists('payments_sum_amount', $this->attributes)) {
            return (float) ($this->attributes['payments_sum_amount'] ?? 0);
        }

        return (float) $this->payments()->sum('amount');
    }

    /**
     * Sisa piutang — uang yang masih ada di tangan pelanggan.
     */
    public function amountOwed(): float
    {
        return $this->receivableTotal() - $this->totalPaid();
    }

    public function isPaidOff(): bool
    {
        return $this->amountOwed() <= 0.005;
    }

    public function returns(): HasManyThrough
    {
        return $this->hasManyThrough(SaleReturn::class, SaleItem::class, 'sale_id', 'sale_item_id');
    }
}
