<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOperationalCategoryRequest;
use App\Models\OperationalCategory;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OperationalCategoryController extends Controller
{
    public function index()
    {
        return Inertia::render('OperationalCategory/Index', [
            'categories' => Auth::user()->operationalCategories()
                ->whereNull('parent_id')
                ->with('children')
                ->orderBy('name')
                ->get(['id', 'parent_id', 'name']),
        ]);
    }

    public function store(StoreOperationalCategoryRequest $request)
    {
        Auth::user()->operationalCategories()->create($request->validated());

        return redirect()->route('operational-categories.index');
    }

    public function destroy(OperationalCategory $operationalCategory)
    {
        $operationalCategory->delete();

        return redirect()->route('operational-categories.index');
    }
}
