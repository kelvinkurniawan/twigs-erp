<?php

namespace App\Http\Controllers;

use App\Models\FinishedGood;
use App\Models\Production;
use App\Models\RawMaterial;
use App\Models\Sale;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $today = Carbon::today();
        $monthStart = $today->copy()->startOfMonth();

        $cashTotal = $user->bankAccounts()->get()->sum(fn ($account) => $account->currentBalance());

        $salesThisMonth = $user->sales()->whereDate('date', '>=', $monthStart)->get(['sell_total', 'margin_total']);

        $finishedGoods = $user->finishedGoods()->get();
        $lowStockGoods = $finishedGoods->filter(fn (FinishedGood $good) => $good->isLowStock())->values();

        $rawMaterialValue = $user->rawMaterials()->get()
            ->sum(fn (RawMaterial $material) => $material->currentStock() * $material->avgCost());
        $finishedGoodValue = $finishedGoods->sum(fn (FinishedGood $good) => $good->currentStock() * $good->avgCost());

        $productionsInProgress = $user->productions()->where('status', 'in_progress')->count();

        $productionsUnpaid = $user->productions()->where('status', 'completed')
            ->withSum('payments', 'amount')
            ->get()
            ->filter(fn (Production $production) => (float) ($production->payments_sum_amount ?? 0) <= 0)
            ->count();

        $salesByDate = $user->sales()
            ->whereDate('date', '>=', $today->copy()->subDays(29))
            ->selectRaw('date, SUM(sell_total) as total')
            ->groupBy('date')
            ->get()
            ->keyBy(fn ($row) => $row->date->toDateString());

        $salesTrend = collect(range(29, 0))->map(function ($daysAgo) use ($salesByDate, $today) {
            $date = $today->copy()->subDays($daysAgo)->toDateString();

            return ['date' => $date, 'total' => (float) ($salesByDate[$date]->total ?? 0)];
        })->values();

        $recentSales = $user->sales()
            ->with(['salesChannel:id,name', 'items.finishedGood:id,name,unit'])
            ->latest('date')->latest('id')
            ->take(5)
            ->get()
            ->map(fn (Sale $sale) => [
                'id' => $sale->id,
                'date' => $sale->date->toDateString(),
                'channel' => $sale->salesChannel->name,
                'items_summary' => $sale->items
                    ->map(fn ($item) => "{$item->quantity} {$item->finishedGood->unit} {$item->finishedGood->name}")
                    ->join(', '),
                'sell_total' => (float) $sale->sell_total,
                'margin_total' => (float) $sale->margin_total,
            ]);

        return Inertia::render('Dashboard', [
            'cashTotal' => (float) $cashTotal,
            'salesTotalThisMonth' => (float) $salesThisMonth->sum('sell_total'),
            'marginThisMonth' => (float) $salesThisMonth->sum('margin_total'),
            'inventoryValue' => $rawMaterialValue + $finishedGoodValue,
            'lowStockCount' => $lowStockGoods->count(),
            'lowStockGoods' => $lowStockGoods->take(5)->map(fn (FinishedGood $good) => [
                'id' => $good->id,
                'name' => $good->name,
                'unit' => $good->unit,
                'current_stock' => $good->currentStock(),
                'min_stock' => $good->min_stock,
            ]),
            'productionsInProgress' => $productionsInProgress,
            'productionsUnpaid' => $productionsUnpaid,
            'salesTrend' => $salesTrend,
            'recentSales' => $recentSales,
        ]);
    }
}
