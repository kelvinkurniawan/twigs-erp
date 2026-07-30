<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

class Production extends Model
{
    use BelongsToUser;

    protected $fillable = [
        'user_id', 'production_vendor_id', 'raw_material_id', 'quantity_used',
        'finished_good_id', 'quantity_produced', 'material_unit_cost',
        'material_cost_total', 'agreed_vendor_cost', 'status', 'completed_at', 'date', 'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'completed_at' => 'date',
        'quantity_used' => 'decimal:2',
        'quantity_produced' => 'decimal:2',
        'material_unit_cost' => 'decimal:2',
        'material_cost_total' => 'decimal:2',
        'agreed_vendor_cost' => 'decimal:2',
    ];

    /**
     * Biaya produksi selalu sama dengan total pembayaran yang tercatat — tidak diinput manual.
     * Pakai relasi/agregat yang sudah dimuat kalau ada, supaya tidak query ulang per baris di listing.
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
     * Membagi biaya batch ke tiap baris output. Biaya bahan dibagi menurut bobot
     * (quantity x weight), biaya jasa menurut vendor_cost yang disepakati per baris — tapi yang
     * dibagi tetap pembayaran yang nyata tercatat, supaya total HPP selalu sama dengan
     * material_cost_total + totalPaid().
     *
     * Sengaja tidak dibulatkan di sini; pembulatan hanya di tampilan, supaya jumlah alokasi
     * tidak pernah meleset dari totalnya.
     *
     * @return \Illuminate\Support\Collection<int, array{item_id: int, finished_good_id: int, quantity_produced: float, weight_total: float, material_cost: float, conversion_cost: float, total_cost: float, cost_per_unit: float|null}>
     */
    public function costBreakdown(): Collection
    {
        $items = $this->items;
        $weightBase = $items->sum(fn (ProductionItem $item) => $item->weightTotal());
        $vendorBase = (float) $items->sum('vendor_cost');
        $quantityBase = (float) $items->sum('quantity_produced');
        $materialTotal = (float) $this->material_cost_total;
        $paidTotal = $this->totalPaid();

        return $items->map(function (ProductionItem $item) use ($weightBase, $vendorBase, $quantityBase, $materialTotal, $paidTotal) {
            $quantity = (float) $item->quantity_produced;

            $materialShare = match (true) {
                $weightBase > 0 => $item->weightTotal() / $weightBase,
                $quantityBase > 0 => $quantity / $quantityBase,
                default => 0.0,
            };

            // vendor_cost belum diisi di semua baris — jatuhkan ke porsi bobot
            $vendorShare = $vendorBase > 0 ? (float) $item->vendor_cost / $vendorBase : $materialShare;

            $materialCost = $materialTotal * $materialShare;
            $conversionCost = $paidTotal * $vendorShare;
            $totalCost = $materialCost + $conversionCost;

            return [
                'item_id' => $item->id,
                'finished_good_id' => $item->finished_good_id,
                'quantity_produced' => $quantity,
                'weight_total' => $item->weightTotal(),
                'material_cost' => $materialCost,
                'conversion_cost' => $conversionCost,
                'total_cost' => $totalCost,
                'cost_per_unit' => $quantity > 0 ? $totalCost / $quantity : null,
            ];
        });
    }

    /**
     * Sisa utang ke vendor = biaya yang disepakati di awal dikurangi total yang sudah dibayar.
     * Kalau agreed_vendor_cost tidak diisi atau produksinya dibatalkan, dianggap tidak ada utang.
     */
    public function amountOwed(): float
    {
        if ($this->status === 'cancelled' || $this->agreed_vendor_cost === null) {
            return 0.0;
        }

        return max(0.0, (float) $this->agreed_vendor_cost - $this->totalPaid());
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function productionVendor(): BelongsTo
    {
        return $this->belongsTo(ProductionVendor::class);
    }

    public function rawMaterial(): BelongsTo
    {
        return $this->belongsTo(RawMaterial::class);
    }

    /**
     * ponytail: relasi legacy — hasil produksi sekarang di items(). Hapus setelah rilis stabil.
     */
    public function finishedGood(): BelongsTo
    {
        return $this->belongsTo(FinishedGood::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ProductionItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(ProductionPayment::class);
    }
}
