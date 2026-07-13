<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BankAccount extends Model
{
    use BelongsToUser;

    protected $fillable = ['user_id', 'bank_name', 'account_holder', 'account_number', 'opening_balance'];

    protected $casts = [
        'opening_balance' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cashflows(): HasMany
    {
        return $this->hasMany(Cashflow::class);
    }

    public function currentBalance(): float
    {
        return $this->opening_balance
            + $this->cashflows()->where('type', 'in')->sum('amount')
            - $this->cashflows()->where('type', 'out')->sum('amount');
    }
}
