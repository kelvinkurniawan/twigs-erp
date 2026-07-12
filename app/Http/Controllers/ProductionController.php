<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompleteProductionRequest;
use App\Http\Requests\PayProductionRequest;
use App\Http\Requests\StoreProductionRequest;
use App\Models\Production;
use App\Models\ProductionPayment;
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
            ->withSum('payments', 'amount')
            ->latest('date')
            ->latest('id');

        if ($month) {
            [$year, $monthNumber] = explode('-', $month);
            $query->whereYear('date', $year)->whereMonth('date', $monthNumber);
        }

        $productions = $query->paginate(15)->withQueryString();
        $productions->through(fn (Production $p) => [
            ...$p->toArray(),
            'cost_per_unit' => $p->costPerUnit(),
        ]);

        return Inertia::render('Production/Index', [
            'productions' => $productions,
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
        $production->load([
            'productionVendor:id,name',
            'rawMaterial:id,name,unit',
            'finishedGood:id,name,unit',
            'payments' => fn ($query) => $query->with('bankAccount:id,bank_name')->latest('paid_at')->latest('id'),
        ]);

        return Inertia::render('Production/Show', [
            'production' => [
                ...$production->toArray(),
                'cost_per_unit' => $production->costPerUnit(),
            ],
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

        $production->update([
            'quantity_produced' => $request->validated('quantity_produced'),
            'status' => 'completed',
            'completed_at' => $request->validated('completed_at'),
        ]);

        return redirect()->route('productions.show', $production);
    }

    public function update(CompleteProductionRequest $request, Production $production)
    {
        abort_if($production->status !== 'completed', 422, 'Hanya produksi yang sudah selesai yang bisa diedit hasil jadinya.');

        $newQuantity = (float) $request->validated('quantity_produced');
        $delta = $newQuantity - (float) $production->quantity_produced;

        if ($delta < 0 && $production->finishedGood->currentStock() + $delta < 0) {
            throw ValidationException::withMessages([
                'quantity_produced' => 'Jumlah hasil jadi tidak bisa dikurangi karena sudah ada barang yang terjual dari stok ini.',
            ]);
        }

        $production->update([
            'quantity_produced' => $newQuantity,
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
        abort_if($production->status === 'cancelled', 422, 'Produksi yang dibatalkan tidak bisa dibayar.');

        DB::transaction(function () use ($request, $production) {
            $payment = $production->payments()->create($request->validated());

            $payment->cashflow()->create([
                'user_id' => Auth::id(),
                'bank_account_id' => $payment->bank_account_id,
                'date' => $payment->paid_at,
                'type' => 'out',
                'source' => 'production',
                'category' => 'Biaya Produksi',
                'amount' => $payment->amount,
                'description' => $payment->notes,
            ]);
        });

        return redirect()->route('productions.show', $production);
    }

    public function updatePayment(PayProductionRequest $request, Production $production, ProductionPayment $payment)
    {
        abort_if($payment->production_id !== $production->id, 404);

        DB::transaction(function () use ($request, $payment) {
            $payment->update($request->validated());

            $payment->cashflow()->update([
                'bank_account_id' => $payment->bank_account_id,
                'date' => $payment->paid_at,
                'amount' => $payment->amount,
                'description' => $payment->notes,
            ]);
        });

        return redirect()->route('productions.show', $production);
    }

    public function destroyPayment(Production $production, ProductionPayment $payment)
    {
        abort_if($payment->production_id !== $production->id, 404);

        $payment->delete();

        return redirect()->route('productions.show', $production);
    }

    public function destroy(Production $production)
    {
        $production->delete();

        return redirect()->route('productions.index');
    }
}
