<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cashflow extends Model
{
    use BelongsToUser;

    protected $fillable = ['user_id', 'bank_account_id', 'business_capital_id', 'operational_category_id', 'raw_material_purchase_id', 'finished_good_purchase_id', 'production_id', 'production_payment_id', 'sale_id', 'sale_payment_id', 'sale_return_id', 'date', 'type', 'source', 'category', 'amount', 'description'];

    protected $casts = [
        'date' => 'date',
        'amount' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function businessCapital(): BelongsTo
    {
        return $this->belongsTo(BusinessCapital::class);
    }

    public function operationalCategory(): BelongsTo
    {
        return $this->belongsTo(OperationalCategory::class);
    }
}
