<?php

namespace App\Http\Controllers;

use App\Models\SaleItem;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SalesReportController extends Controller
{
    public function products()
    {
        $products = SaleItem::whereHas('sale', fn ($query) => $query->where('user_id', Auth::id()))
            ->with('finishedGood:id,name,unit')
            ->selectRaw('finished_good_id, SUM(quantity) as quantity, SUM(sell_total) as sell_total, SUM(hpp_total) as hpp_total, SUM(margin_total) as margin_total')
            ->groupBy('finished_good_id')
            ->get()
            ->sortByDesc(fn ($row) => (float) $row->margin_total)
            ->values();

        return Inertia::render('Reports/Sales/Products', [
            'products' => $products,
            'totalSell' => (float) $products->sum('sell_total'),
            'totalHpp' => (float) $products->sum('hpp_total'),
            'totalMargin' => (float) $products->sum('margin_total'),
        ]);
    }

    public function index()
    {
        $months = Auth::user()->sales()
            ->selectRaw("DATE_FORMAT(date, '%Y-%m') as month, SUM(sell_total) as total, SUM(margin_total) as margin, COUNT(*) as transactions")
            ->groupBy('month')
            ->orderByDesc('month')
            ->get();

        return Inertia::render('Reports/Sales/Index', [
            'months' => $months,
        ]);
    }

    public function show(string $month)
    {
        abort_unless(preg_match('/^\d{4}-\d{2}$/', $month), 404);

        [$year, $monthNumber] = explode('-', $month);

        $days = Auth::user()->sales()
            ->whereYear('date', $year)
            ->whereMonth('date', $monthNumber)
            ->selectRaw('date, SUM(sell_total) as total, SUM(margin_total) as margin, COUNT(*) as transactions')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return Inertia::render('Reports/Sales/Show', [
            'month' => $month,
            'days' => $days,
            'totalSales' => (float) $days->sum('total'),
            'totalMargin' => (float) $days->sum('margin'),
            'totalTransactions' => (int) $days->sum('transactions'),
        ]);
    }
}
