<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompleteProductionRequest;
use App\Http\Requests\PayProductionRequest;
use App\Http\Requests\StoreProductionRequest;
use App\Models\FinishedGood;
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
            ->with(['productionVendor:id,name', 'rawMaterial:id,name,unit', 'items.finishedGood:id,name,unit'])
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
            'cost_breakdown' => $p->costBreakdown(),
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
        ]);
    }

    public function show(Production $production)
    {
        $production->load([
            'productionVendor:id,name',
            'rawMaterial:id,name,unit',
            'items.finishedGood:id,name,unit',
            'payments' => fn ($query) => $query->with('bankAccount:id,bank_name')->latest('paid_at')->latest('id'),
        ]);

        return Inertia::render('Production/Show', [
            'production' => [
                ...$production->toArray(),
                'cost_breakdown' => $production->costBreakdown(),
            ],
            'bankAccounts' => Auth::user()->bankAccounts()->get(['id', 'bank_name']),
            'finishedGoods' => Auth::user()->finishedGoods()
                ->with('productCategory:id,name,weight')
                ->orderBy('name')
                ->get(['id', 'name', 'unit', 'product_category_id'])
                ->map(fn (FinishedGood $good) => [
                    'id' => $good->id,
                    'name' => $good->name,
                    'unit' => $good->unit,
                    'category_name' => $good->productCategory?->name,
                    'weight' => (float) ($good->productCategory?->weight ?? 1),
                ]),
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

        DB::transaction(function () use ($request, $production) {
            $this->syncItems($production, $request->validated('items'));

            $production->update([
                'status' => 'completed',
                'completed_at' => $request->validated('completed_at'),
            ]);
        });

        return redirect()->route('productions.show', $production);
    }

    public function update(CompleteProductionRequest $request, Production $production)
    {
        abort_if($production->status !== 'completed', 422, 'Hanya produksi yang sudah selesai yang bisa diedit hasil jadinya.');

        DB::transaction(function () use ($request, $production) {
            $affectedIds = $production->items()->pluck('finished_good_id');

            $this->syncItems($production, $request->validated('items'));

            $production->update(['completed_at' => $request->validated('completed_at')]);

            // dicek setelah items ditulis ulang supaya sekalian menangkap baris yang dihapus,
            // bukan cuma yang jumlahnya dikurangi
            $affected = FinishedGood::findMany($affectedIds->merge($production->items()->pluck('finished_good_id'))->unique());

            foreach ($affected as $good) {
                if ($good->currentStock() < 0) {
                    throw ValidationException::withMessages([
                        'items' => "Hasil jadi \"{$good->name}\" tidak bisa dikurangi karena sudah ada barang yang terjual dari stok ini.",
                    ]);
                }
            }
        });

        return redirect()->route('productions.show', $production);
    }

    /**
     * Tulis ulang baris output produksi. Bobot selalu di-snapshot dari kategori produk saat ini —
     * mengubah bobot master setelahnya tidak akan menggeser HPP produksi ini.
     *
     * @param  array<int, array{finished_good_id: int, quantity_produced: numeric, vendor_cost?: numeric|null}>  $items
     */
    private function syncItems(Production $production, array $items): void
    {
        $weights = FinishedGood::with('productCategory:id,weight')
            ->findMany(array_column($items, 'finished_good_id'))
            ->mapWithKeys(fn (FinishedGood $good) => [$good->id => (float) ($good->productCategory?->weight ?? 1)]);

        $production->items()->delete();

        $production->items()->createMany(array_map(fn (array $item) => [
            'finished_good_id' => $item['finished_good_id'],
            'quantity_produced' => $item['quantity_produced'],
            'weight' => $weights[$item['finished_good_id']] ?? 1,
            'vendor_cost' => $item['vendor_cost'] ?? 0,
        ], $items));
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
