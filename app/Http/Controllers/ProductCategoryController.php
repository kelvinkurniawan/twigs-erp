<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductCategoryRequest;
use App\Models\ProductCategory;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProductCategoryController extends Controller
{
    public function index()
    {
        return Inertia::render('ProductCategory/Index', [
            'categories' => Auth::user()->productCategories()
                ->withCount('finishedGoods')
                ->orderBy('name')
                ->get(['id', 'name', 'weight', 'notes']),
        ]);
    }

    public function store(StoreProductCategoryRequest $request)
    {
        Auth::user()->productCategories()->create($request->validated());

        return redirect()->route('product-categories.index');
    }

    public function update(StoreProductCategoryRequest $request, ProductCategory $productCategory)
    {
        // bobot yang sudah dipakai produksi selesai sudah di-snapshot ke production_items,
        // jadi mengubahnya di sini hanya berpengaruh ke produksi berikutnya
        $productCategory->update($request->validated());

        return redirect()->route('product-categories.index');
    }

    public function destroy(ProductCategory $productCategory)
    {
        abort_if($productCategory->finishedGoods()->exists(), 422, 'Kategori ini masih dipakai barang jadi, tidak bisa dihapus.');

        $productCategory->delete();

        return redirect()->route('product-categories.index');
    }
}
