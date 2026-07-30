<?php

namespace App\Http\Controllers;

use App\Models\FinishedGood;
use App\Models\RawMaterial;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class InventoryReportController extends Controller
{
    public function index()
    {
        $rawMaterials = Auth::user()->rawMaterials()->orderBy('name')->get()
            ->map(function (RawMaterial $material) {
                $stock = $material->currentStock();
                $avgCost = $material->avgCost();

                return [
                    'id' => $material->id,
                    'name' => $material->name,
                    'unit' => $material->unit,
                    'current_stock' => $stock,
                    'avg_cost' => $avgCost,
                    'value' => $stock * $avgCost,
                ];
            });

        $finishedGoods = Auth::user()->finishedGoods()->orderBy('name')->get()
            ->map(function (FinishedGood $good) {
                $stock = $good->currentStock();
                $avgCost = $good->avgCost();

                return [
                    'id' => $good->id,
                    'name' => $good->name,
                    'unit' => $good->unit,
                    'current_stock' => $stock,
                    'avg_cost' => $avgCost,
                    'value' => $stock * $avgCost,
                    'is_low_stock' => $good->isLowStock(),
                ];
            });

        // Total dipakai dari sumber yang sama dengan Neraca. Kolom 'value' per baris tetap
        // stok x rata-rata biaya (berguna untuk lihat mana yang paling banyak nyangkut), jadi
        // jumlah per baris bisa sedikit beda dari total di bawahnya.
        return Inertia::render('Reports/Inventory/Index', [
            'rawMaterials' => $rawMaterials,
            'finishedGoods' => $finishedGoods,
            'rawMaterialValue' => Auth::user()->rawMaterials()->get()
                ->sum(fn (RawMaterial $material) => $material->inventoryValue()),
            'finishedGoodValue' => Auth::user()->finishedGoodInventoryValue(),
        ]);
    }
}
