<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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

    public function costPerUnit(): ?float
    {
        if ($this->quantity_produced === null || (float) $this->quantity_produced <= 0) {
            return null;
        }

        return ((float) $this->material_cost_total + $this->totalPaid()) / (float) $this->quantity_produced;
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

    public function finishedGood(): BelongsTo
    {
        return $this->belongsTo(FinishedGood::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(ProductionPayment::class);
    }
}
