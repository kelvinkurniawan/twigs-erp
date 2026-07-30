<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Support\Facades\Storage;

class FinishedGood extends Model
{
    use BelongsToUser;

    // ponytail: 'category' kolom legacy teks bebas, diganti product_category_id. Hapus setelah rilis stabil.
    protected $fillable = [
        'user_id', 'name', 'sku', 'barcode', 'category', 'product_category_id', 'unit',
        'sell_price', 'min_stock', 'is_active', 'photo_path', 'notes',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function productCategory(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class);
    }

    public function purchases(): HasMany
    {
        return $this->hasMany(FinishedGoodPurchase::class);
    }

    /**
     * ponytail: relasi legacy — dipakai hanya untuk guard "sudah punya transaksi". Stok & HPP
     * sekarang selalu lewat productionItems(). Hapus setelah rilis stabil.
     */
    public function productions(): HasMany
    {
        return $this->hasMany(Production::class);
    }

    public function productionItems(): HasMany
    {
        return $this->hasMany(ProductionItem::class);
    }

    /**
     * Baris output dari produksi yang sudah selesai — sumber tunggal stok masuk & nilai HPP
     * yang berasal dari produksi.
     */
    public function completedProductionItems(): HasMany
    {
        return $this->productionItems()->whereHas('production', fn ($query) => $query->where('status', 'completed'));
    }

    /**
     * Sama seperti completedProductionItems(), tapi sekalian memuat konteks yang dibutuhkan
     * Production::costBreakdown() (baris saudara + total pembayaran) supaya alokasi tidak
     * query ulang untuk setiap baris.
     *
     * @return \Illuminate\Database\Eloquent\Collection<int, ProductionItem>
     */
    private function allocatedProductionItems(): EloquentCollection
    {
        return $this->completedProductionItems()
            ->with(['production' => fn ($query) => $query->with('items')->withSum('payments', 'amount')])
            ->get();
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
        return (float) $this->completedProductionItems()->sum('quantity_produced')
            + (float) $this->purchases()->sum('quantity')
            - (float) $this->saleItems()->sum('quantity')
            + (float) $this->returnsReceived()->sum('returned_quantity')
            - (float) $this->returnsIssued()->sum('replacement_quantity');
    }

    /**
     * Total biaya semua barang ini yang pernah masuk stok — porsi batch produksi yang jatuh ke
     * barang ini, ditambah pembelian barang jadi.
     */
    public function inboundValue(): float
    {
        // porsi batch yang jatuh ke barang ini saja, bukan seluruh nilai produksinya
        $productionValue = $this->allocatedProductionItems()
            ->sum(fn (ProductionItem $item) => $item->allocation()['total_cost']);

        return $productionValue + (float) $this->purchases()->sum('total_price');
    }

    /**
     * HPP barang ini yang sudah dibebankan ke Laba Rugi, memakai angka yang dibekukan saat
     * transaksi terjadi. User::costOfGoodsSold() adalah penjumlahan method ini atas semua barang.
     */
    public function costOfGoodsSoldValue(): float
    {
        $sold = (float) $this->saleItems()->sum('hpp_total');

        // barang ini diretur balik ke stok, jadi HPP-nya dibatalkan
        $returnedBack = $this->returnsReceived()->with('saleItem:id,hpp_unit')->get()
            ->sum(fn (SaleReturn $return) => (float) $return->returned_quantity * (float) ($return->saleItem->hpp_unit ?? 0));

        // barang ini keluar sebagai pengganti saat tukar, jadi HPP-nya dibebankan
        $replacementOut = (float) $this->returnsIssued()->get()
            ->sum(fn (SaleReturn $return) => (float) $return->replacement_quantity * (float) $return->replacement_hpp_unit);

        return $sold - $returnedBack + $replacementOut;
    }

    /**
     * Nilai persediaan barang ini = yang pernah masuk dikurangi yang sudah dibebankan.
     */
    public function inventoryValue(): float
    {
        return $this->inboundValue() - $this->costOfGoodsSoldValue();
    }

    /**
     * Rata-rata HPP per unit. Dipakai untuk menentukan hpp_unit saat penjualan baru dicatat dan
     * untuk tampilan — BUKAN untuk menilai persediaan di Neraca; lihat inventoryValue().
     */
    public function avgCost(): float
    {
        // dibagi total qty yang PERNAH masuk (bukan currentStock()) — kalau dibagi stok saat ini,
        // avg cost akan naik palsu setiap kali ada barang terjual (nilai tetap sama, stok berkurang).
        $totalInboundQty = (float) $this->completedProductionItems()->sum('quantity_produced')
            + (float) $this->purchases()->sum('quantity');

        return $totalInboundQty > 0 ? $this->inboundValue() / $totalInboundQty : 0.0;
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

        $productionEvents = $this->allocatedProductionItems()
            ->map(fn (ProductionItem $item) => [
                'date' => $item->production->completed_at,
                'source' => 'Produksi',
                'quantity' => (float) $item->quantity_produced,
                'unit_cost' => $item->allocation()['cost_per_unit'] ?? 0.0,
                'value' => $item->allocation()['total_cost'],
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

        $productionEvents = $this->completedProductionItems()->with('production:id,completed_at')->get()
            ->map(fn (ProductionItem $item) => [
                'date' => $item->production->completed_at,
                'source' => 'Produksi',
                'type' => 'in',
                'quantity' => (float) $item->quantity_produced,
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
