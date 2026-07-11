<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOtherIncomeRequest;
use App\Models\Cashflow;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OtherIncomeController extends Controller
{
    public function index()
    {
        $incomes = Cashflow::where('user_id', Auth::id())
            ->where('source', 'other_income')
            ->with('bankAccount:id,bank_name')
            ->latest('date')
            ->latest('id')
            ->get();

        return Inertia::render('OtherIncome/Index', [
            'incomes' => $incomes,
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
            'total' => (float) $incomes->sum('amount'),
        ]);
    }

    public function store(StoreOtherIncomeRequest $request)
    {
        Auth::user()->cashflows()->create([
            ...$request->validated(),
            'type' => 'in',
            'source' => 'other_income',
        ]);

        return redirect()->route('other-incomes.index');
    }

    public function destroy(Cashflow $cashflow)
    {
        abort_if($cashflow->source !== 'other_income' || $cashflow->user_id !== Auth::id(), 404);

        $cashflow->delete();

        return redirect()->route('other-incomes.index');
    }
}
