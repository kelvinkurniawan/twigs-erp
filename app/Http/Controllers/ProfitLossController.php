<?php

namespace App\Http\Controllers;

use App\Models\Cashflow;
use App\Models\Sale;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProfitLossController extends Controller
{
    // ponytail: cash-basis P&L from cashflow entries — capital injections excluded
    // since they're equity, not revenue. Upgrade to accrual accounting if needed later.
    //
    // Pembelian bahan mentah, pembelian barang jadi, dan biaya produksi TIDAK dihitung sebagai
    // beban di sini — uang itu berubah jadi nilai persediaan (lihat Neraca), bukan beban periode.
    // Beban baru diakui sebagai "Harga Pokok Penjualan" saat barangnya benar-benar terjual.
    private const INVENTORY_SOURCES = ['raw_material_purchase', 'finished_goods_purchase', 'production'];

    public function index()
    {
        // Pendapatan penjualan diakui saat barang keluar (lihat User::revenue()), bukan saat uang
        // diterima — sepasang dengan HPP yang juga diakui di titik itu. Pemasukan lain tetap
        // mengikuti cashflow.
        $salesRevenue = Auth::user()->sales()->with('salesChannel:id,name')->get()
            ->groupBy(fn (Sale $sale) => "Penjualan - {$sale->salesChannel->name}")
            ->map(fn ($sales, $category) => [
                'category' => $category,
                'total' => $sales->sum(fn (Sale $sale) => $sale->receivableTotal()),
            ]);

        $otherIncome = Cashflow::where('user_id', Auth::id())
            ->where('type', 'in')
            ->whereNotIn('source', ['capital', 'sale'])
            ->selectRaw('category, sum(amount) as total')
            ->groupBy('category')
            ->get()
            ->map(fn ($row) => ['category' => $row->category, 'total' => (float) $row->total]);

        $revenue = $salesRevenue->values()->concat($otherIncome)->values();

        // beban dikelompokkan per kategori INDUK dulu (biar ringkas) — rincian per sub-kategori
        // baru ditampilkan saat baris induknya diklik di frontend.
        $expenseRows = Cashflow::where('user_id', Auth::id())
            ->where('type', 'out')
            ->whereNotIn('source', self::INVENTORY_SOURCES)
            ->with('operationalCategory.parent')
            ->get()
            ->map(function (Cashflow $cashflow) {
                $operationalCategory = $cashflow->operationalCategory;
                $parent = $operationalCategory?->parent?->name ?? $operationalCategory?->name ?? $cashflow->category;
                $child = $operationalCategory?->parent ? $operationalCategory->name : null;

                return ['parent' => $parent, 'child' => $child, 'amount' => (float) $cashflow->amount];
            });

        // Angka yang sama persis dipakai Neraca untuk mengurangi nilai persediaan — kalau kedua
        // laporan menghitung sendiri-sendiri, Laba Ditahan dan Laba Bersih akan lari.
        $cogs = Auth::user()->costOfGoodsSold();

        if ($cogs != 0.0) {
            $expenseRows->push(['parent' => 'Harga Pokok Penjualan (HPP)', 'child' => null, 'amount' => $cogs]);
        }

        // Bahan dan ongkos yang hangus karena produksi dibatalkan: nilainya keluar dari aset
        // tanpa menghasilkan barang, jadi harus diakui sebagai kerugian periode.
        $cancelledLoss = Auth::user()->cancelledProductionLoss();

        if ($cancelledLoss != 0.0) {
            $expenseRows->push(['parent' => 'Kerugian Produksi Dibatalkan', 'child' => null, 'amount' => $cancelledLoss]);
        }

        $expenses = $expenseRows->groupBy('parent')
            ->map(fn ($rows, $parent) => [
                'category' => $parent,
                'total' => $rows->sum('amount'),
                'items' => $rows->groupBy(fn (array $row) => $row['child'] ?? $parent)
                    ->map(fn ($subRows, $label) => ['category' => $label, 'total' => $subRows->sum('amount')])
                    ->values(),
            ])
            ->values();

        $totalRevenue = (float) $revenue->sum('total');
        $totalExpenses = (float) $expenseRows->sum('amount');

        return Inertia::render('ProfitLoss/Index', [
            'revenue' => $revenue,
            'expenses' => $expenses,
            'totalRevenue' => $totalRevenue,
            'totalExpenses' => $totalExpenses,
            'netProfit' => $totalRevenue - $totalExpenses,
        ]);
    }
}
