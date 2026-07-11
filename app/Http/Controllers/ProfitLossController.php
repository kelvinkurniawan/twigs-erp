<?php

namespace App\Http\Controllers;

use App\Models\Cashflow;
use App\Models\SaleItem;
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
        $revenue = Cashflow::where('user_id', Auth::id())
            ->where('type', 'in')
            ->where('source', '!=', 'capital')
            ->selectRaw('category, sum(amount) as total')
            ->groupBy('category')
            ->get();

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

        $cogs = (float) SaleItem::whereHas('sale', fn ($query) => $query->where('user_id', Auth::id()))->sum('hpp_total');

        if ($cogs > 0) {
            $expenseRows->push(['parent' => 'Harga Pokok Penjualan (HPP)', 'child' => null, 'amount' => $cogs]);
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
