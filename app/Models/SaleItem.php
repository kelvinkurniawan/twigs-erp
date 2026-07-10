<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItem extends Model
{
    protected $fillable = [
        'sale_id', 'finished_good_id', 'quantity', 'sell_unit_price',
        'sell_total', 'hpp_unit', 'hpp_total', 'margin_total',
    ];

    protected $casts = [
        'quantity' => 'decimal:2',
        'sell_unit_price' => 'decimal:2',
        'sell_total' => 'decimal:2',
        'hpp_unit' => 'decimal:2',
        'hpp_total' => 'decimal:2',
        'margin_total' => 'decimal:2',
    ];

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function finishedGood(): BelongsTo
    {
        return $this->belongsTo(FinishedGood::class);
    }
}
