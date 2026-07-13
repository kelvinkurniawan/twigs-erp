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
