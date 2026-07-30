<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFinishedGoodRequest;
use App\Models\FinishedGood;
use App\Models\SalesChannel;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class FinishedGoodController extends Controller
{
    public function index()
    {
        $finishedGoods = Auth::user()->finishedGoods()->with('productCategory:id,name,weight')->latest()->get();

        return Inertia::render('FinishedGood/Index', [
            'finishedGoods' => $finishedGoods->map(fn (FinishedGood $good) => $this->present($good)),
            'productCategories' => Auth::user()->productCategories()->orderBy('name')->get(['id', 'name', 'weight']),
        ]);
    }

    public function show(FinishedGood $finishedGood)
    {
        $sellPrice = $finishedGood->sell_price !== null ? (float) $finishedGood->sell_price : null;

        $channelRecommendations = Auth::user()->salesChannels()->orderBy('name')->get()
            ->map(function (SalesChannel $channel) use ($sellPrice) {
                $fee = (float) $channel->fee_percentage;
                $recommendedPrice = ($sellPrice !== null && $fee < 100)
                    ? round($sellPrice / (1 - $fee / 100), 2)
                    : null;

                return [
                    'id' => $channel->id,
                    'name' => $channel->name,
                    'fee_percentage' => $fee,
                    'recommended_price' => $recommendedPrice,
                ];
            });

        $finishedGood->load('productCategory:id,name,weight');

        return Inertia::render('FinishedGood/Show', [
            'finishedGood' => $this->present($finishedGood),
            'stockLedger' => $finishedGood->stockLedger(),
            'costHistory' => $finishedGood->costHistory(),
            'channelRecommendations' => $channelRecommendations,
        ]);
    }

    private function present(FinishedGood $good): array
    {
        return [
            'id' => $good->id,
            'name' => $good->name,
            'sku' => $good->sku,
            'barcode' => $good->barcode,
            'product_category_id' => $good->product_category_id,
            'product_category' => $good->productCategory?->only(['id', 'name', 'weight']),
            'unit' => $good->unit,
            'sell_price' => $good->sell_price,
            'min_stock' => $good->min_stock,
            'is_active' => $good->is_active,
            'photo_url' => $good->photoUrl(),
            'notes' => $good->notes,
            'current_stock' => $good->currentStock(),
            'avg_cost' => $good->avgCost(),
            'is_low_stock' => $good->isLowStock(),
        ];
    }

    public function store(StoreFinishedGoodRequest $request)
    {
        $data = $request->safe()->except('photo');

        if ($request->hasFile('photo')) {
            $data['photo_path'] = $request->file('photo')->store('finished-goods', 'public');
        }

        Auth::user()->finishedGoods()->create($data);

        return redirect()->route('finished-goods.index');
    }

    public function update(StoreFinishedGoodRequest $request, FinishedGood $finishedGood)
    {
        $data = $request->safe()->except('photo');

        if ($request->hasFile('photo')) {
            if ($finishedGood->photo_path) {
                Storage::disk('public')->delete($finishedGood->photo_path);
            }

            $data['photo_path'] = $request->file('photo')->store('finished-goods', 'public');
        }

        $finishedGood->update($data);

        return redirect()->route('finished-goods.index');
    }

    public function destroy(FinishedGood $finishedGood)
    {
        abort_if(
            $finishedGood->purchases()->exists() || $finishedGood->productionItems()->exists() || $finishedGood->productions()->exists(),
            422,
            'Barang jadi ini sudah punya transaksi, tidak bisa dihapus.'
        );

        if ($finishedGood->photo_path) {
            Storage::disk('public')->delete($finishedGood->photo_path);
        }

        $finishedGood->delete();

        return redirect()->route('finished-goods.index');
    }
}
