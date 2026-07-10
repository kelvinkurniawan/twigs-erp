<?php

namespace App\Http\Controllers;

use App\Models\Cashflow;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProfitLossController extends Controller
{
    // ponytail: cash-basis P&L from cashflow entries — capital injections excluded
    // since they're equity, not revenue. Upgrade to accrual accounting if needed later.
    public function index()
    {
        $revenue = Cashflow::where('user_id', Auth::id())
            ->where('type', 'in')
            ->where('source', '!=', 'capital')
            ->selectRaw('category, sum(amount) as total')
            ->groupBy('category')
            ->get();

        $expenses = Cashflow::where('user_id', Auth::id())
            ->where('type', 'out')
            ->selectRaw('category, sum(amount) as total')
            ->groupBy('category')
            ->get();

        $totalRevenue = (float) $revenue->sum('total');
        $totalExpenses = (float) $expenses->sum('total');

        return Inertia::render('ProfitLoss/Index', [
            'revenue' => $revenue,
            'expenses' => $expenses,
            'totalRevenue' => $totalRevenue,
            'totalExpenses' => $totalExpenses,
            'netProfit' => $totalRevenue - $totalExpenses,
        ]);
    }
}
