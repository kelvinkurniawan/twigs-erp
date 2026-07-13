<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Facades\Storage;

class FinishedGood extends Model
{
    use BelongsToUser;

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

    /**
     * Retur yang mengembalikan barang ini ke stok (barang ini yang diretur oleh customer).
     */
    public function returnsReceived(): HasManyThrough
    {
        return $this->hasManyThrough(SaleReturn::class, SaleItem::class, 'finished_good_id', 'sale_item_id');
    }

    /**
     * Retur yang mengeluarkan barang ini dari stok (barang ini yang jadi pengganti saat tukar).
     */
    public function returnsIssued(): HasMany
    {
        return $this->hasMany(SaleReturn::class, 'replacement_finished_good_id');
    }

    public function currentStock(): float
    {
        return (float) $this->productions()->where('status', 'completed')->sum('quantity_produced')
            + (float) $this->purchases()->sum('quantity')
            - (float) $this->saleItems()->sum('quantity')
            + (float) $this->returnsReceived()->sum('returned_quantity')
            - (float) $this->returnsIssued()->sum('replacement_quantity');
    }

    public function avgCost(): float
    {
        // dibagi total qty yang PERNAH masuk (bukan currentStock()) — kalau dibagi stok saat ini,
        // avg cost akan naik palsu setiap kali ada barang terjual (nilai tetap sama, stok berkurang).
        $totalInboundQty = (float) $this->productions()->where('status', 'completed')->sum('quantity_produced')
            + (float) $this->purchases()->sum('quantity');

        if ($totalInboundQty <= 0) {
            return 0.0;
        }

        $completedProductions = $this->productions()->where('status', 'completed')->withSum('payments', 'amount')->get();
        $productionValue = $completedProductions->sum(fn (Production $p) => (float) $p->material_cost_total + $p->totalPaid());
        $purchaseValue = (float) $this->purchases()->sum('total_price');

        return ($productionValue + $purchaseValue) / $totalInboundQty;
    }

    public function isLowStock(): bool
    {
        return $this->min_stock !== null && $this->currentStock() <= (float) $this->min_stock;
    }

    public function photoUrl(): ?string
    {
        return $this->photo_path ? Storage::url($this->photo_path) : null;
    }

    /**
     * Riwayat HPP: setiap kali stok bertambah (pembelian atau produksi selesai), hitung ulang
     * rata-rata berjalan — sama seperti avgCost(), tapi dicatat per titik waktu, bukan cuma nilai akhir.
     *
     * @return list<array{date: string, source: string, quantity: float, unit_cost: float, avg_cost_after: float}>
     */
    public function costHistory(): array
    {
        $purchaseEvents = $this->purchases()->orderBy('date')->orderBy('id')->get()
            ->map(fn (FinishedGoodPurchase $p) => [
                'date' => $p->date,
                'source' => 'Pembelian Barang Jadi',
                'quantity' => (float) $p->quantity,
                'unit_cost' => (float) $p->unit_cost,
                'value' => (float) $p->total_price,
            ]);

        $productionEvents = $this->productions()->where('status', 'completed')
            ->orderBy('completed_at')->orderBy('id')->get()
            ->map(fn (Production $p) => [
                'date' => $p->completed_at,
                'source' => 'Produksi',
                'quantity' => (float) $p->quantity_produced,
                'unit_cost' => $p->costPerUnit(),
                'value' => (float) $p->material_cost_total + $p->totalPaid(),
            ]);

        $cumulativeQty = 0.0;
        $cumulativeValue = 0.0;

        return $purchaseEvents->concat($productionEvents)
            ->sortBy(fn (array $event) => $event['date'])
            ->map(function (array $event) use (&$cumulativeQty, &$cumulativeValue) {
                $cumulativeQty += $event['quantity'];
                $cumulativeValue += $event['value'];

                return [
                    'date' => $event['date']->toDateString(),
                    'source' => $event['source'],
                    'quantity' => $event['quantity'],
                    'unit_cost' => round($event['unit_cost'], 2),
                    'avg_cost_after' => $cumulativeQty > 0 ? round($cumulativeValue / $cumulativeQty, 2) : 0.0,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Buku besar persediaan: semua mutasi stok (masuk & keluar) berurutan waktu, dengan saldo berjalan.
     * Beda dengan costHistory() — ini termasuk penjualan (keluar), tapi tidak menghitung HPP.
     *
     * @return list<array{date: string, source: string, type: string, quantity: float, running_stock: float}>
     */
    public function stockLedger(): array
    {
        $purchaseEvents = $this->purchases()->orderBy('date')->orderBy('id')->get()
            ->map(fn (FinishedGoodPurchase $p) => [
                'date' => $p->date,
                'source' => 'Pembelian Barang Jadi',
                'type' => 'in',
                'quantity' => (float) $p->quantity,
            ]);

        $productionEvents = $this->productions()->where('status', 'completed')
            ->orderBy('completed_at')->orderBy('id')->get()
            ->map(fn (Production $p) => [
                'date' => $p->completed_at,
                'source' => 'Produksi',
                'type' => 'in',
                'quantity' => (float) $p->quantity_produced,
            ]);

        $saleEvents = $this->saleItems()->with('sale:id,date')->get()
            ->map(fn (SaleItem $item) => [
                'date' => $item->sale->date,
                'source' => 'Penjualan',
                'type' => 'out',
                'quantity' => (float) $item->quantity,
            ]);

        $runningStock = 0.0;

        return $purchaseEvents->concat($productionEvents)->concat($saleEvents)
            ->sortBy(fn (array $event) => $event['date'])
            ->map(function (array $event) use (&$runningStock) {
                $runningStock += $event['type'] === 'in' ? $event['quantity'] : -$event['quantity'];

                return [
                    'date' => $event['date']->toDateString(),
                    'source' => $event['source'],
                    'type' => $event['type'],
                    'quantity' => $event['quantity'],
                    'running_stock' => $runningStock,
                ];
            })
            ->values()
            ->all();
    }
}
