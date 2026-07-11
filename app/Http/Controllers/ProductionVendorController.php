<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductionVendorRequest;
use App\Models\ProductionVendor;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProductionVendorController extends Controller
{
    public function index()
    {
        $vendors = Auth::user()->productionVendors()
            ->with(['productions' => fn ($query) => $query->withSum('payments', 'amount')])
            ->orderBy('name')
            ->get();

        return Inertia::render('ProductionVendor/Index', [
            'vendors' => $vendors->map(fn (ProductionVendor $vendor) => [
                'id' => $vendor->id,
                'name' => $vendor->name,
                'phone' => $vendor->phone,
                'notes' => $vendor->notes,
                'stats' => $vendor->stats(),
            ]),
        ]);
    }

    public function store(StoreProductionVendorRequest $request)
    {
        Auth::user()->productionVendors()->create($request->validated());

        return redirect()->route('production-vendors.index');
    }

    public function destroy(ProductionVendor $productionVendor)
    {
        abort_if($productionVendor->productions()->exists(), 422, 'Vendor ini sudah punya riwayat produksi, tidak bisa dihapus.');

        $productionVendor->delete();

        return redirect()->route('production-vendors.index');
    }
}
