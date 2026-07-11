<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CashflowController extends Controller
{
    // ponytail: read-only ledger — entries are created via business-capital,
    // operational-expenses, and other-transactions, never entered here directly.
    public function index()
    {
        $bankAccounts = Auth::user()->bankAccounts()->get();

        return Inertia::render('Cashflow/Index', [
            'bankAccounts' => $bankAccounts->map(fn (BankAccount $account) => [
                'id' => $account->id,
                'bank_name' => $account->bank_name,
                'account_holder' => $account->account_holder,
                'account_number' => $account->account_number,
                'current_balance' => $account->currentBalance(),
            ]),
        ]);
    }

    public function show(BankAccount $bankAccount)
    {
        abort_if($bankAccount->user_id !== Auth::id(), 404);

        $cashflows = $bankAccount->cashflows()->latest('date')->latest('id')->get();

        return Inertia::render('Cashflow/Show', [
            'bankAccount' => [
                'id' => $bankAccount->id,
                'bank_name' => $bankAccount->bank_name,
                'account_holder' => $bankAccount->account_holder,
                'current_balance' => $bankAccount->currentBalance(),
            ],
            'cashflows' => $cashflows,
            'totals' => [
                'in' => (float) $cashflows->where('type', 'in')->sum('amount'),
                'out' => (float) $cashflows->where('type', 'out')->sum('amount'),
            ],
        ]);
    }
}
