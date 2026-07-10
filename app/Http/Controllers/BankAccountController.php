<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBankAccountRequest;
use App\Models\BankAccount;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BankAccountController extends Controller
{
    public function index()
    {
        $bankAccounts = Auth::user()->bankAccounts()->latest()->get();

        return Inertia::render('BankAccount/Index', [
            'bankAccounts' => $bankAccounts->map(fn (BankAccount $account) => [
                'id' => $account->id,
                'bank_name' => $account->bank_name,
                'account_holder' => $account->account_holder,
                'account_number' => $account->account_number,
                'opening_balance' => $account->opening_balance,
                'current_balance' => $account->currentBalance(),
            ]),
        ]);
    }

    public function store(StoreBankAccountRequest $request)
    {
        Auth::user()->bankAccounts()->create($request->validated());

        return redirect()->route('bank-accounts.index');
    }

    public function destroy(BankAccount $bankAccount)
    {
        $bankAccount->delete();

        return redirect()->route('bank-accounts.index');
    }
}
