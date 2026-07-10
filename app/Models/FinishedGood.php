<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class FinishedGood extends Model
{
    protected $fillable = [
        'user_id', 'name', 'sku', 'barcode', 'category', 'unit',
        'sell_price', 'min_stock', 'is_active', 'photo_path', 'notes',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function purchases(): HasMany
    {
        return $this->hasMany(FinishedGoodPurchase::class);
    }

    public function productions(): HasMany
    {
        return $this->hasMany(Production::class);
    }

    public function saleItems(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    public function currentStock(): float
    {
        return (float) $this->productions()->where('status', 'completed')->sum('quantity_produced')
            + (float) $this->purchases()->sum('quantity')
            - (float) $this->saleItems()->sum('quantity');
    }

    public function avgCost(): float
    {
        $stock = $this->currentStock();

        if ($stock <= 0) {
            return 0.0;
        }

        $productionValue = (float) $this->productions()->where('status', 'completed')
            ->selectRaw('SUM(cost_per_unit * quantity_produced) as total')->value('total');
        $purchaseValue = (float) $this->purchases()->sum('total_price');

        return ($productionValue + $purchaseValue) / $stock;
    }

    public function isLowStock(): bool
    {
        return $this->min_stock !== null && $this->currentStock() <= (float) $this->min_stock;
    }

    public function photoUrl(): ?string
    {
        return $this->photo_path ? Storage::url($this->photo_path) : null;
    }
}
