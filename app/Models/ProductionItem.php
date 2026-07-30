<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Satu jenis barang jadi yang dihasilkan sebuah produksi. Tidak punya user_id — kepemilikan
 * ikut parent-nya (Production punya global scope BelongsToUser), sama seperti SaleItem.
 */
class ProductionItem extends Model
{
    protected $fillable = [
        'production_id', 'finished_good_id', 'quantity_produced', 'weight', 'vendor_cost',
    ];

    protected $casts = [
        'quantity_produced' => 'decimal:2',
        'weight' => 'decimal:4',
        'vendor_cost' => 'decimal:2',
    ];

    public function production(): BelongsTo
    {
        return $this->belongsTo(Production::class);
    }

    public function finishedGood(): BelongsTo
    {
        return $this->belongsTo(FinishedGood::class);
    }

    /**
     * Total bobot baris ini — dasar pembagian biaya bahan antar baris output.
     */
    public function weightTotal(): float
    {
        return (float) $this->quantity_produced * (float) $this->weight;
    }

    /**
     * @return array{item_id: int, finished_good_id: int, quantity_produced: float, weight_total: float, material_cost: float, conversion_cost: float, total_cost: float, cost_per_unit: float|null}
     */
    public function allocation(): array
    {
        return $this->production->costBreakdown()->firstWhere('item_id', $this->id);
    }
}
