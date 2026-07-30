<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class SaleReturn extends Model
{
    use BelongsToUser;

    protected $fillable = [
        'user_id', 'sale_item_id', 'returned_quantity',
        'replacement_finished_good_id', 'replacement_quantity', 'replacement_sell_unit_price',
        'replacement_hpp_unit', 'price_difference', 'bank_account_id', 'date', 'reason', 'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'returned_quantity' => 'decimal:2',
        'replacement_quantity' => 'decimal:2',
        'replacement_sell_unit_price' => 'decimal:2',
        'replacement_hpp_unit' => 'decimal:2',
        'price_difference' => 'decimal:2',
    ];

    public function saleItem(): BelongsTo
    {
        return $this->belongsTo(SaleItem::class);
    }

    public function replacementFinishedGood(): BelongsTo
    {
        return $this->belongsTo(FinishedGood::class, 'replacement_finished_good_id');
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
