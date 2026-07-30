<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RawMaterial extends Model
{
    use BelongsToUser;

    protected $fillable = ['user_id', 'name', 'unit', 'min_stock', 'notes'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function purchases(): HasMany
    {
        return $this->hasMany(RawMaterialPurchase::class);
    }

    public function productions(): HasMany
    {
        return $this->hasMany(Production::class);
    }

    public function currentStock(): float
    {
        return (float) $this->purchases()->sum('quantity') - (float) $this->productions()->sum('quantity_used');
    }

    /**
     * Rata-rata biaya per satuan. Dipakai untuk menentukan tarif bahan saat produksi baru dibuat
     * dan untuk tampilan — BUKAN untuk menilai persediaan di Neraca; lihat inventoryValue().
     */
    public function avgCost(): float
    {
        $quantity = (float) $this->purchases()->sum('quantity');

        return $quantity > 0 ? (float) $this->purchases()->sum('total_price') / $quantity : 0.0;
    }

    /**
     * Nilai persediaan = semua yang pernah dibeli dikurangi yang sudah dibebankan ke produksi
     * (memakai material_cost_total, tarif yang dibekukan saat produksi dibuat).
     *
     * Sengaja tidak memakai currentStock() x avgCost(): kalau harga beli berubah, cara itu
     * menilai ulang bahan yang sudah keluar dengan tarif baru, sehingga Neraca tidak lagi cocok
     * dengan biaya yang benar-benar dibebankan dan selisihnya nyangkut di laba ditahan.
     */
    public function inventoryValue(): float
    {
        return (float) $this->purchases()->sum('total_price') - (float) $this->productions()->sum('material_cost_total');
    }

    public function isLowStock(): bool
    {
        return $this->min_stock !== null && $this->currentStock() <= (float) $this->min_stock;
    }
}
