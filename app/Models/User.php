<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

#[Fillable(['name', 'email', 'password', 'store_name', 'store_logo_path', 'receipt_note'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function bankAccounts(): HasMany
    {
        return $this->hasMany(BankAccount::class);
    }

    public function cashflows(): HasMany
    {
        return $this->hasMany(Cashflow::class);
    }

    public function businessCapitals(): HasMany
    {
        return $this->hasMany(BusinessCapital::class);
    }

    public function operationalCategories(): HasMany
    {
        return $this->hasMany(OperationalCategory::class);
    }

    public function rawMaterials(): HasMany
    {
        return $this->hasMany(RawMaterial::class);
    }

    public function rawMaterialPurchases(): HasMany
    {
        return $this->hasMany(RawMaterialPurchase::class);
    }

    public function productCategories(): HasMany
    {
        return $this->hasMany(ProductCategory::class);
    }

    public function finishedGoods(): HasMany
    {
        return $this->hasMany(FinishedGood::class);
    }

    public function finishedGoodPurchases(): HasMany
    {
        return $this->hasMany(FinishedGoodPurchase::class);
    }

    public function productions(): HasMany
    {
        return $this->hasMany(Production::class);
    }

    public function productionVendors(): HasMany
    {
        return $this->hasMany(ProductionVendor::class);
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }

    public function salesChannels(): HasMany
    {
        return $this->hasMany(SalesChannel::class);
    }

    public function sales(): HasMany
    {
        return $this->hasMany(Sale::class);
    }

    public function saleReturns(): HasMany
    {
        return $this->hasMany(SaleReturn::class);
    }

    /*
    |--------------------------------------------------------------------------
    | Angka bersama Laba Rugi & Neraca
    |--------------------------------------------------------------------------
    | Keempat method di bawah ini adalah satu-satunya sumber kebenaran untuk angka
    | yang muncul di dua laporan sekaligus. Kalau tiap laporan menghitung sendiri,
    | Laba Ditahan (angka sisa di Neraca) dan Laba Bersih akan lari satu sama lain
    | dan selisihnya tidak kelihatan sampai ada yang mencocokkan manual.
    |
    | Semua memakai dasar KAS: biaya jasa produksi diakui sebesar uang yang benar-benar
    | dibayar, bukan yang disepakati. Konsekuensinya utang ke vendor sengaja tidak
    | tampil sebagai kewajiban di Neraca — kalau ditampilkan, laporan jadi setengah
    | akrual dan identitas Aset = Kewajiban + Modal + Laba Ditahan pecah.
    */

    /**
     * Total HPP yang dibebankan ke Laba Rugi, memakai angka yang dibekukan saat transaksi
     * terjadi. Neraca mengurangi nilai persediaan dengan angka yang sama persis.
     */
    public function costOfGoodsSold(): float
    {
        return $this->finishedGoods()->get()->sum(fn (FinishedGood $good) => $good->costOfGoodsSoldValue());
    }

    /**
     * Pendapatan diakui saat barang keluar, bukan saat uang diterima — sepasang dengan HPP yang
     * juga sudah diakui di titik itu. Untuk penjualan tunai angkanya sama dengan uang masuk,
     * jadi tidak ada yang bergeser; bedanya baru terasa kalau ada penjualan kredit.
     *
     * Pemasukan non-penjualan (bunga bank, pendapatan lain, selisih tukar retur) tetap dari
     * cashflow, karena tidak punya dokumen penjualan sendiri.
     */
    public function revenue(): float
    {
        $sales = $this->sales()->get()->sum(fn (Sale $sale) => $sale->receivableTotal());

        $otherIncome = (float) Cashflow::where('user_id', $this->id)
            ->where('type', 'in')
            ->whereNotIn('source', ['capital', 'sale'])
            ->sum('amount');

        return $sales + $otherIncome;
    }

    /**
     * Piutang: barang sudah keluar tapi uangnya masih di tangan pelanggan. Ini pasangan aset dari
     * pendapatan yang sudah diakui di atas — tanpa pos ini, penjualan kredit akan terlihat
     * menaikkan laba tanpa menaikkan aset mana pun.
     */
    public function receivableValue(): float
    {
        return $this->sales()->withSum('payments', 'amount')->get()
            ->sum(fn (Sale $sale) => $sale->amountOwed());
    }

    /**
     * Nilai persediaan barang jadi = semua yang pernah masuk dikurangi yang sudah dibebankan.
     */
    public function finishedGoodInventoryValue(): float
    {
        return $this->finishedGoods()->get()->sum(fn (FinishedGood $good) => $good->inventoryValue());
    }

    /**
     * Barang dalam proses: bahan yang sudah dipotong dari stok dan ongkos yang sudah dibayar
     * untuk produksi yang masih berjalan. Belum jadi beban apa pun — masih aset, cuma berubah bentuk.
     */
    public function workInProcessValue(): float
    {
        return (float) $this->productions()->where('status', 'in_progress')
            ->withSum('payments', 'amount')
            ->get()
            ->sum(fn (Production $production) => (float) $production->material_cost_total + $production->totalPaid());
    }

    /**
     * Produksi yang dibatalkan: bahannya sudah keluar dari stok dan tidak dikembalikan, ongkosnya
     * terlanjur dibayar, tapi tidak ada barang jadi yang dihasilkan. Nilainya hangus, jadi harus
     * muncul sebagai kerugian di Laba Rugi — bukan diam-diam mengurangi laba ditahan.
     *
     * (Kalau bahannya sebenarnya masih bisa dipakai, hapus produksinya, jangan dibatalkan —
     * menghapus mengembalikan bahan ke stok.)
     */
    public function cancelledProductionLoss(): float
    {
        return (float) $this->productions()->where('status', 'cancelled')
            ->withSum('payments', 'amount')
            ->get()
            ->sum(fn (Production $production) => (float) $production->material_cost_total + $production->totalPaid());
    }

    public function storeName(): string
    {
        return $this->store_name ?: $this->name;
    }

    public function storeLogoUrl(): ?string
    {
        return $this->store_logo_path ? Storage::url($this->store_logo_path) : null;
    }

    public function lowStockItems(): Collection
    {
        $goods = $this->finishedGoods()->get()
            ->filter(fn (FinishedGood $good) => $good->isLowStock())
            ->values()
            ->map(fn (FinishedGood $good) => [
                'type' => 'finished_good',
                'id' => $good->id,
                'name' => $good->name,
                'unit' => $good->unit,
                'current_stock' => $good->currentStock(),
                'min_stock' => $good->min_stock,
            ]);

        $materials = $this->rawMaterials()->get()
            ->filter(fn (RawMaterial $material) => $material->isLowStock())
            ->values()
            ->map(fn (RawMaterial $material) => [
                'type' => 'raw_material',
                'id' => $material->id,
                'name' => $material->name,
                'unit' => $material->unit,
                'current_stock' => $material->currentStock(),
                'min_stock' => $material->min_stock,
            ]);

        return $goods->concat($materials);
    }
}
