<?php

namespace App\Http\Controllers;

use App\Models\Cashflow;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CashflowController extends Controller
{
    // ponytail: read-only ledger — entries are created via business-capital,
    // operational-expenses, and other-transactions, never entered here directly.
    public function index()
    {
        $cashflows = Cashflow::where('user_id', Auth::id())
            ->with('bankAccount:id,bank_name')
            ->latest('date')
            ->latest('id')
            ->get();

        return Inertia::render('Cashflow/Index', [
            'cashflows' => $cashflows,
            'totals' => [
                'in' => (float) $cashflows->where('type', 'in')->sum('amount'),
                'out' => (float) $cashflows->where('type', 'out')->sum('amount'),
            ],
        ]);
    }
}
