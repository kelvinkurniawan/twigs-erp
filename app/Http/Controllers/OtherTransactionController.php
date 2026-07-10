<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOtherTransactionRequest;
use App\Models\Cashflow;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OtherTransactionController extends Controller
{
    public function index()
    {
        $transactions = Cashflow::where('user_id', Auth::id())
            ->where('source', 'other')
            ->with('bankAccount:id,bank_name')
            ->latest('date')
            ->latest('id')
            ->get();

        return Inertia::render('OtherTransaction/Index', [
            'transactions' => $transactions,
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
            'totals' => [
                'in' => (float) $transactions->where('type', 'in')->sum('amount'),
                'out' => (float) $transactions->where('type', 'out')->sum('amount'),
            ],
        ]);
    }

    public function store(StoreOtherTransactionRequest $request)
    {
        Auth::user()->cashflows()->create([
            ...$request->validated(),
            'source' => 'other',
        ]);

        return redirect()->route('other-transactions.index');
    }

    public function destroy(Cashflow $cashflow)
    {
        abort_if($cashflow->source !== 'other', 404);

        $cashflow->delete();

        return redirect()->route('other-transactions.index');
    }
}
