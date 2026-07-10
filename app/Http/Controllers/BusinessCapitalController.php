<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBusinessCapitalRequest;
use App\Models\BusinessCapital;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BusinessCapitalController extends Controller
{
    public function index()
    {
        return Inertia::render('BusinessCapital/Index', [
            'businessCapitals' => BusinessCapital::with('bankAccount:id,bank_name')
                ->where('user_id', Auth::id())
                ->latest('date')
                ->latest('id')
                ->get(),
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
        ]);
    }

    public function store(StoreBusinessCapitalRequest $request)
    {
        DB::transaction(function () use ($request) {
            $businessCapital = Auth::user()->businessCapitals()->create($request->validated());

            $businessCapital->cashflow()->create([
                'user_id' => Auth::id(),
                'bank_account_id' => $businessCapital->bank_account_id,
                'date' => $businessCapital->date,
                'type' => 'in',
                'source' => 'capital',
                'category' => 'Modal Usaha',
                'amount' => $businessCapital->amount,
                'description' => $businessCapital->notes,
            ]);
        });

        return redirect()->route('business-capital.index');
    }

    public function destroy(BusinessCapital $businessCapital)
    {
        $businessCapital->delete();

        return redirect()->route('business-capital.index');
    }
}
