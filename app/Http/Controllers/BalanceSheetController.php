<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use App\Models\FinishedGood;
use App\Models\Production;
use App\Models\RawMaterial;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BalanceSheetController extends Controller
{
    // ponytail: single-entry computed report (masih cash-basis, tanpa jurnal berpasangan) —
    // upgrade ke double-entry bookkeeping penuh kalau butuh laporan yang lebih rinci.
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

        // BusinessCapital(source=Loan) adalah utang, bukan modal — dipisah ke Liabilities.
        $loanCapital = (float) Auth::user()->businessCapitals()->where('source', 'Loan')->sum('amount');
        $equityCapital = (float) Auth::user()->businessCapitals()->where('source', '!=', 'Loan')->sum('amount');

        $productionPayable = Auth::user()->productions()
            ->where('status', '!=', 'cancelled')
            ->whereNotNull('agreed_vendor_cost')
            ->withSum('payments', 'amount')
            ->get()
            ->sum(fn (Production $production) => $production->amountOwed());

        $liabilityItems = collect([
            ['name' => 'Pinjaman (Modal)', 'balance' => $loanCapital],
            ['name' => 'Utang Produksi ke Vendor', 'balance' => $productionPayable],
        ]);

        $liabilityGroups = collect([
            ['name' => 'Utang Usaha', 'items' => $liabilityItems, 'total' => $liabilityItems->sum('balance')],
        ]);

        $totalLiabilities = $liabilityGroups->sum('total');
        $totalCapital = $equityCapital;
        $retainedEarnings = $totalAssets - $totalLiabilities - $totalCapital;

        return Inertia::render('BalanceSheet/Index', [
            'assetGroups' => $assetGroups,
            'totalAssets' => $totalAssets,
            'liabilityGroups' => $liabilityGroups,
            'totalLiabilities' => $totalLiabilities,
            'totalCapital' => $totalCapital,
            'retainedEarnings' => $retainedEarnings,
        ]);
    }
}
