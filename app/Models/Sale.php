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

    public function cashflow(): HasOne
    {
        return $this->hasOne(Cashflow::class);
    }

    public function returns(): HasManyThrough
    {
        return $this->hasManyThrough(SaleReturn::class, SaleItem::class, 'sale_id', 'sale_item_id');
    }
}
