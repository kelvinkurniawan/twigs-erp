<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRawMaterialPurchaseRequest;
use App\Models\RawMaterialPurchase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RawMaterialPurchaseController extends Controller
{
    public function index()
    {
        return Inertia::render('RawMaterialPurchase/Index', [
            'purchases' => Auth::user()->rawMaterialPurchases()
                ->with(['bankAccount:id,bank_name', 'rawMaterial:id,name,unit'])
                ->latest('date')
                ->latest('id')
                ->get(),
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
            'rawMaterials' => Auth::user()->rawMaterials()->orderBy('name')->get(['id', 'name', 'unit']),
        ]);
    }

    public function store(StoreRawMaterialPurchaseRequest $request)
    {
        DB::transaction(function () use ($request) {
            $totalPrice = $request->validated('quantity') * $request->validated('unit_price');

            $purchase = Auth::user()->rawMaterialPurchases()->create([
                ...$request->validated(),
                'total_price' => $totalPrice,
            ]);

            $purchase->cashflow()->create([
                'user_id' => Auth::id(),
                'bank_account_id' => $purchase->bank_account_id,
                'date' => $purchase->date,
                'type' => 'out',
                'source' => 'raw_material_purchase',
                'category' => 'Pembelian Bahan Mentah',
                'amount' => $totalPrice,
                'description' => $purchase->notes,
            ]);
        });

        return redirect()->route('raw-material-purchases.index');
    }

    public function destroy(RawMaterialPurchase $rawMaterialPurchase)
    {
        $rawMaterialPurchase->delete();

        return redirect()->route('raw-material-purchases.index');
    }
}
