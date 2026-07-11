<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use App\Models\FinishedGood;
use App\Models\RawMaterial;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BalanceSheetController extends Controller
{
    // ponytail: single-entry computed report (no ledger/liabilities module yet) —
    // upgrade to full double-entry bookkeeping if liabilities tracking is needed later.
    public function index()
    {
        $cashItems = Auth::user()->bankAccounts()->get()
            ->map(fn (BankAccount $account) => [
                'name' => $account->bank_name.' - '.$account->account_holder,
                'balance' => $account->currentBalance(),
            ]);

        // nilai persediaan = stok saat ini x HPP rata-rata — bahan mentah belum berubah nilai,
        // barang jadi otomatis naik senilai (bahan terpakai + biaya produksi) begitu produksi selesai,
        // karena avgCost() barang jadi menghitung dari situ (lihat FinishedGood::avgCost()).
        $rawMaterialInventory = Auth::user()->rawMaterials()->get()
            ->sum(fn (RawMaterial $material) => $material->currentStock() * $material->avgCost());

        $finishedGoodInventory = Auth::user()->finishedGoods()->get()
            ->sum(fn (FinishedGood $good) => $good->currentStock() * $good->avgCost());

        $inventoryItems = collect([
            ['name' => 'Bahan Mentah', 'balance' => $rawMaterialInventory],
            ['name' => 'Barang Jadi', 'balance' => $finishedGoodInventory],
        ]);

        $assetGroups = collect([
            ['name' => 'Kas', 'items' => $cashItems, 'total' => $cashItems->sum('balance')],
            ['name' => 'Persediaan', 'items' => $inventoryItems, 'total' => $inventoryItems->sum('balance')],
        ]);

        $totalAssets = $assetGroups->sum('total');
        $totalCapital = (float) Auth::user()->businessCapitals()->sum('amount');
        $retainedEarnings = $totalAssets - $totalCapital;

        return Inertia::render('BalanceSheet/Index', [
            'assetGroups' => $assetGroups,
            'totalAssets' => $totalAssets,
            'totalCapital' => $totalCapital,
            'retainedEarnings' => $retainedEarnings,
        ]);
    }
}
