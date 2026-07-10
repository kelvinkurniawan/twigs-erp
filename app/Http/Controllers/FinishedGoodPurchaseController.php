<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFinishedGoodPurchaseRequest;
use App\Models\FinishedGoodPurchase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class FinishedGoodPurchaseController extends Controller
{
    public function index(Request $request)
    {
        $month = $request->query('month');

        $query = Auth::user()->finishedGoodPurchases()
            ->with(['bankAccount:id,bank_name', 'finishedGood:id,name,unit'])
            ->latest('date')
            ->latest('id');

        if ($month) {
            [$year, $monthNumber] = explode('-', $month);
            $query->whereYear('date', $year)->whereMonth('date', $monthNumber);
        }

        return Inertia::render('FinishedGoodPurchase/Index', [
            'purchases' => $query->paginate(15)->withQueryString(),
            'filters' => ['month' => $month],
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
            'finishedGoods' => Auth::user()->finishedGoods()->orderBy('name')->get(['id', 'name', 'unit']),
        ]);
    }

    public function store(StoreFinishedGoodPurchaseRequest $request)
    {
        DB::transaction(function () use ($request) {
            $unitCost = $request->validated('total_price') / $request->validated('quantity');

            $purchase = Auth::user()->finishedGoodPurchases()->create([
                ...$request->validated(),
                'unit_cost' => $unitCost,
            ]);

            $purchase->cashflow()->create([
                'user_id' => Auth::id(),
                'bank_account_id' => $purchase->bank_account_id,
                'date' => $purchase->date,
                'type' => 'out',
                'source' => 'finished_goods_purchase',
                'category' => 'Pembelian Barang Jadi',
                'amount' => $purchase->total_price,
                'description' => $purchase->notes,
            ]);
        });

        return redirect()->route('finished-good-purchases.index');
    }

    public function destroy(FinishedGoodPurchase $finishedGoodPurchase)
    {
        $finishedGoodPurchase->delete();

        return redirect()->route('finished-good-purchases.index');
    }
}
