<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Production extends Model
{
    protected $fillable = [
        'user_id', 'bank_account_id', 'production_vendor_id', 'raw_material_id', 'quantity_used',
        'finished_good_id', 'quantity_produced', 'material_unit_cost',
        'material_cost_total', 'production_cost_total', 'cost_per_unit',
        'status', 'completed_at', 'paid_at', 'date', 'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'completed_at' => 'date',
        'paid_at' => 'date',
        'quantity_used' => 'decimal:2',
        'quantity_produced' => 'decimal:2',
        'material_unit_cost' => 'decimal:2',
        'material_cost_total' => 'decimal:2',
        'production_cost_total' => 'decimal:2',
        'cost_per_unit' => 'decimal:2',
    ];

    public function isPaid(): bool
    {
        return $this->paid_at !== null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function productionVendor(): BelongsTo
    {
        return $this->belongsTo(ProductionVendor::class);
    }

    public function rawMaterial(): BelongsTo
    {
        return $this->belongsTo(RawMaterial::class);
    }

    public function finishedGood(): BelongsTo
    {
        return $this->belongsTo(FinishedGood::class);
    }

    public function cashflow(): HasOne
    {
        return $this->hasOne(Cashflow::class);
    }
}
