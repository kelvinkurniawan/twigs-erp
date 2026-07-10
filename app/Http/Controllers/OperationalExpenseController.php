<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOperationalExpenseRequest;
use App\Models\Cashflow;
use App\Models\OperationalCategory;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OperationalExpenseController extends Controller
{
    public function index()
    {
        $expenses = Cashflow::where('user_id', Auth::id())
            ->where('source', 'operational')
            ->with('bankAccount:id,bank_name')
            ->latest('date')
            ->latest('id')
            ->get();

        return Inertia::render('OperationalExpense/Index', [
            'expenses' => $expenses,
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
            'categories' => Auth::user()->operationalCategories()
                ->whereNull('parent_id')
                ->with('children')
                ->orderBy('name')
                ->get(['id', 'parent_id', 'name']),
            'total' => (float) $expenses->sum('amount'),
        ]);
    }

    public function store(StoreOperationalExpenseRequest $request)
    {
        $category = OperationalCategory::with('parent')->findOrFail($request->validated('operational_category_id'));

        Auth::user()->cashflows()->create([
            ...$request->validated(),
            'category' => $category->label(),
            'type' => 'out',
            'source' => 'operational',
        ]);

        return redirect()->route('operational-expenses.index');
    }

    public function destroy(Cashflow $cashflow)
    {
        abort_if($cashflow->source !== 'operational', 404);

        $cashflow->delete();

        return redirect()->route('operational-expenses.index');
    }
}
