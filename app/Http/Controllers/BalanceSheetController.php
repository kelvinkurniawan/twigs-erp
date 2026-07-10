<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BalanceSheetController extends Controller
{
    // ponytail: single-entry computed report (no ledger/liabilities module yet) —
    // upgrade to full double-entry bookkeeping if liabilities tracking is needed later.
    public function index()
    {
        $bankAccounts = Auth::user()->bankAccounts()->get();

        $assets = $bankAccounts->map(fn (BankAccount $account) => [
            'name' => $account->bank_name.' - '.$account->account_holder,
            'balance' => $account->currentBalance(),
        ]);

        $totalAssets = $assets->sum('balance');
        $totalCapital = (float) Auth::user()->businessCapitals()->sum('amount');
        $retainedEarnings = $totalAssets - $totalCapital;

        return Inertia::render('BalanceSheet/Index', [
            'assets' => $assets,
            'totalAssets' => $totalAssets,
            'totalCapital' => $totalCapital,
            'retainedEarnings' => $retainedEarnings,
        ]);
    }
}
