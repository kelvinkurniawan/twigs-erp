<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompleteProductionRequest;
use App\Http\Requests\PayProductionRequest;
use App\Http\Requests\StoreProductionRequest;
use App\Models\Production;
use App\Models\RawMaterial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ProductionController extends Controller
{
    public function index(Request $request)
    {
        $month = $request->query('month');

        $query = Auth::user()->productions()
            ->with(['productionVendor:id,name', 'rawMaterial:id,name,unit', 'finishedGood:id,name,unit'])
            ->latest('date')
            ->latest('id');

        if ($month) {
            [$year, $monthNumber] = explode('-', $month);
            $query->whereYear('date', $year)->whereMonth('date', $monthNumber);
        }

        return Inertia::render('Production/Index', [
            'productions' => $query->paginate(15)->withQueryString(),
            'filters' => ['month' => $month],
            'productionVendors' => Auth::user()->productionVendors()->orderBy('name')->get(['id', 'name']),
            'rawMaterials' => Auth::user()->rawMaterials()->orderBy('name')->get()->map(fn (RawMaterial $material) => [
                'id' => $material->id,
                'name' => $material->name,
                'unit' => $material->unit,
                'current_stock' => $material->currentStock(),
                'avg_cost' => $material->avgCost(),
            ]),
            'finishedGoods' => Auth::user()->finishedGoods()->orderBy('name')->get(['id', 'name', 'unit']),
        ]);
    }

    public function show(Production $production)
    {
        $production->load(['bankAccount:id,bank_name', 'productionVendor:id,name', 'rawMaterial:id,name,unit', 'finishedGood:id,name,unit']);

        return Inertia::render('Production/Show', [
            'production' => $production,
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
        ]);
    }

    public function store(StoreProductionRequest $request)
    {
        $rawMaterial = RawMaterial::findOrFail($request->validated('raw_material_id'));

        if ($request->validated('quantity_used') > $rawMaterial->currentStock()) {
            throw ValidationException::withMessages([
                'quantity_used' => 'Jumlah bahan mentah yang dipakai melebihi stok yang tersedia.',
            ]);
        }

        $materialUnitCost = $rawMaterial->avgCost();

        Auth::user()->productions()->create([
            ...$request->validated(),
            'material_unit_cost' => $materialUnitCost,
            'material_cost_total' => $request->validated('quantity_used') * $materialUnitCost,
            'status' => 'in_progress',
        ]);

        return redirect()->route('productions.index');
    }

    public function complete(CompleteProductionRequest $request, Production $production)
    {
        abort_if($production->status !== 'in_progress', 422, 'Hanya produksi yang sedang diproses yang bisa ditandai selesai.');

        $productionCostTotal = $request->validated('production_cost_total');
        $quantityProduced = $request->validated('quantity_produced');

        $production->update([
            'quantity_produced' => $quantityProduced,
            'production_cost_total' => $productionCostTotal,
            'cost_per_unit' => ($production->material_cost_total + $productionCostTotal) / $quantityProduced,
            'status' => 'completed',
            'completed_at' => $request->validated('completed_at'),
        ]);

        return redirect()->route('productions.show', $production);
    }

    public function cancel(Production $production)
    {
        abort_if($production->status !== 'in_progress', 422, 'Hanya produksi yang sedang diproses yang bisa dibatalkan.');

        $production->update(['status' => 'cancelled']);

        return redirect()->route('productions.show', $production);
    }

    public function pay(PayProductionRequest $request, Production $production)
    {
        abort_if($production->status !== 'completed', 422, 'Produksi harus selesai dulu sebelum dibayar.');
        abort_if($production->isPaid(), 422, 'Produksi ini sudah dibayar.');

        DB::transaction(function () use ($request, $production) {
            $production->update([
                'bank_account_id' => $request->validated('bank_account_id'),
                'paid_at' => $request->validated('paid_at'),
            ]);

            $production->cashflow()->create([
                'user_id' => Auth::id(),
                'bank_account_id' => $production->bank_account_id,
                'date' => $production->paid_at,
                'type' => 'out',
                'source' => 'production',
                'category' => 'Biaya Produksi',
                'amount' => $production->production_cost_total,
                'description' => $production->notes,
            ]);
        });

        return redirect()->route('productions.show', $production);
    }

    public function destroy(Production $production)
    {
        $production->delete();

        return redirect()->route('productions.index');
    }
}
