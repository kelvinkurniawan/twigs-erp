<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRawMaterialRequest;
use App\Models\RawMaterial;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class RawMaterialController extends Controller
{
    public function index()
    {
        $rawMaterials = Auth::user()->rawMaterials()->latest()->get();

        return Inertia::render('RawMaterial/Index', [
            'rawMaterials' => $rawMaterials->map(fn (RawMaterial $material) => [
                'id' => $material->id,
                'name' => $material->name,
                'unit' => $material->unit,
                'min_stock' => $material->min_stock,
                'notes' => $material->notes,
                'current_stock' => $material->currentStock(),
                'avg_cost' => $material->avgCost(),
                'is_low_stock' => $material->isLowStock(),
            ]),
        ]);
    }

    public function store(StoreRawMaterialRequest $request)
    {
        Auth::user()->rawMaterials()->create($request->validated());

        return redirect()->route('raw-materials.index');
    }

    public function update(StoreRawMaterialRequest $request, RawMaterial $rawMaterial)
    {
        $rawMaterial->update($request->validated());

        return redirect()->route('raw-materials.index');
    }

    public function destroy(RawMaterial $rawMaterial)
    {
        abort_if($rawMaterial->purchases()->exists() || $rawMaterial->productions()->exists(), 422, 'Bahan mentah ini sudah punya transaksi, tidak bisa dihapus.');

        $rawMaterial->delete();

        return redirect()->route('raw-materials.index');
    }
}
