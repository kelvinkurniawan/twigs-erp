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

    public function storeName(): string
    {
        return $this->store_name ?: $this->name;
    }

    public function storeLogoUrl(): ?string
    {
        return $this->store_logo_path ? Storage::url($this->store_logo_path) : null;
    }
}
