<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSaleRequest;
use App\Models\FinishedGood;
use App\Models\Sale;
use App\Models\SalesChannel;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SaleController extends Controller
{
    public function index()
    {
        return Inertia::render('Sale/Index', [
            'sales' => Auth::user()->sales()
                ->with(['bankAccount:id,bank_name', 'customer:id,name', 'salesChannel:id,name', 'items.finishedGood:id,name,unit'])
                ->latest('date')
                ->latest('id')
                ->get(),
        ]);
    }

    public function create()
    {
        $user = Auth::user();

        return Inertia::render('Sale/Create', [
            'bankAccounts' => $user->bankAccounts()->get(['id', 'bank_name']),
            'customers' => $user->customers()->orderBy('name')->get(['id', 'name']),
            'salesChannels' => $user->salesChannels()->orderBy('name')->get(['id', 'name', 'fee_percentage']),
            'finishedGoods' => $user->finishedGoods()->orderBy('name')->get()->map(fn (FinishedGood $good) => [
                'id' => $good->id,
                'name' => $good->name,
                'unit' => $good->unit,
                'sell_price' => $good->sell_price,
                'current_stock' => $good->currentStock(),
                'avg_cost' => $good->avgCost(),
                'photo_url' => $good->photoUrl(),
            ]),
        ]);
    }

    public function show(Sale $sale)
    {
        abort_if($sale->user_id !== Auth::id(), 404);

        $sale->load([
            'user:id,name',
            'bankAccount:id,bank_name',
            'customer:id,name,phone,address',
            'salesChannel:id,name,fee_percentage',
            'items.finishedGood:id,name,unit',
            'returns.saleItem.finishedGood:id,name,unit',
            'returns.replacementFinishedGood:id,name,unit',
            'returns.bankAccount:id,bank_name',
        ]);

        $user = Auth::user();

        return Inertia::render('Sale/Show', [
            'sale' => $sale,
            'storeProfile' => [
                'name' => $user->storeName(),
                'logo_url' => $user->storeLogoUrl(),
                'receipt_note' => $user->receipt_note,
            ],
            'bankAccounts' => $user->bankAccounts()->get(['id', 'bank_name']),
            'finishedGoods' => $user->finishedGoods()->orderBy('name')->get()->map(fn (FinishedGood $good) => [
                'id' => $good->id,
                'name' => $good->name,
                'unit' => $good->unit,
                'sell_price' => $good->sell_price,
                'current_stock' => $good->currentStock(),
            ]),
        ]);
    }

    public function store(StoreSaleRequest $request)
    {
        DB::transaction(function () use ($request) {
            $items = collect($request->validated('items'));
            $finishedGoods = FinishedGood::whereIn('id', $items->pluck('finished_good_id')->unique())
                ->get()
                ->keyBy('id');

            $this->assertStockAvailable($items, $finishedGoods);
            $lineItems = $this->buildLineItems($items, $finishedGoods);

            $salesChannel = SalesChannel::findOrFail($request->validated('sales_channel_id'));
            $sellTotal = $lineItems->sum('sell_total');
            $feeTotal = (float) $request->validated('fee_total', 0);

            $sale = Auth::user()->sales()->create([
                'bank_account_id' => $request->validated('bank_account_id'),
                'customer_id' => $request->validated('customer_id'),
                'sales_channel_id' => $salesChannel->id,
                'date' => $request->validated('date'),
                'notes' => $request->validated('notes'),
                'sell_total' => $sellTotal,
                'hpp_total' => $lineItems->sum('hpp_total'),
                'fee_total' => $feeTotal,
                'margin_total' => $lineItems->sum('margin_total') - $feeTotal,
            ]);

            $sale->items()->createMany($lineItems);

            $sale->cashflow()->create([
                'user_id' => Auth::id(),
                'bank_account_id' => $sale->bank_account_id,
                'date' => $sale->date,
                'type' => 'in',
                'source' => 'sale',
                'category' => "Penjualan - {$salesChannel->name}",
                'amount' => $sellTotal - $feeTotal,
                'description' => $sale->notes,
            ]);
        });

        return redirect()->route('sales.index');
    }

    public function edit(Sale $sale)
    {
        $user = Auth::user();
        $sale->load('items');

        $ownQuantityByFinishedGood = $sale->items->groupBy('finished_good_id')
            ->map(fn ($group) => (float) $group->sum('quantity'));

        return Inertia::render('Sale/Edit', [
            'sale' => $sale,
            'bankAccounts' => $user->bankAccounts()->get(['id', 'bank_name']),
            'customers' => $user->customers()->orderBy('name')->get(['id', 'name']),
            'salesChannels' => $user->salesChannels()->orderBy('name')->get(['id', 'name', 'fee_percentage']),
            'finishedGoods' => $user->finishedGoods()->orderBy('name')->get()->map(fn (FinishedGood $good) => [
                'id' => $good->id,
                'name' => $good->name,
                'unit' => $good->unit,
                'sell_price' => $good->sell_price,
                // stok saat ini + qty yang sudah "dipakai" sale ini sendiri, supaya batas stok di form
                // tidak salah nge-block angka lama milik sale yang sedang diedit.
                'current_stock' => $good->currentStock() + ($ownQuantityByFinishedGood[$good->id] ?? 0),
                'avg_cost' => $good->avgCost(),
                'photo_url' => $good->photoUrl(),
            ]),
        ]);
    }

    public function update(StoreSaleRequest $request, Sale $sale)
    {
        DB::transaction(function () use ($request, $sale) {
            // hapus item lama duluan — currentStock()/avgCost() query langsung ke sale_items,
            // jadi begitu dihapus, pengecekan stok di bawah otomatis benar tanpa perlu logic tambahan.
            $sale->items()->delete();

            $items = collect($request->validated('items'));
            $finishedGoods = FinishedGood::whereIn('id', $items->pluck('finished_good_id')->unique())
                ->get()
                ->keyBy('id');

            $this->assertStockAvailable($items, $finishedGoods);
            $lineItems = $this->buildLineItems($items, $finishedGoods);

            $salesChannel = SalesChannel::findOrFail($request->validated('sales_channel_id'));
            $sellTotal = $lineItems->sum('sell_total');
            $feeTotal = (float) $request->validated('fee_total', 0);

            $sale->update([
                'bank_account_id' => $request->validated('bank_account_id'),
                'customer_id' => $request->validated('customer_id'),
                'sales_channel_id' => $salesChannel->id,
                'date' => $request->validated('date'),
                'notes' => $request->validated('notes'),
                'sell_total' => $sellTotal,
                'hpp_total' => $lineItems->sum('hpp_total'),
                'fee_total' => $feeTotal,
                'margin_total' => $lineItems->sum('margin_total') - $feeTotal,
            ]);

            $sale->items()->createMany($lineItems);

            $sale->cashflow()->update([
                'bank_account_id' => $sale->bank_account_id,
                'date' => $sale->date,
                'category' => "Penjualan - {$salesChannel->name}",
                'amount' => $sellTotal - $feeTotal,
                'description' => $sale->notes,
            ]);
        });

        return redirect()->route('sales.show', $sale);
    }

    public function destroy(Sale $sale)
    {
        $sale->delete();

        return redirect()->route('sales.index');
    }

    private function assertStockAvailable(Collection $items, Collection $finishedGoods): void
    {
        $quantityByFinishedGood = $items->groupBy('finished_good_id')
            ->map(fn ($group) => $group->sum('quantity'));

        foreach ($quantityByFinishedGood as $finishedGoodId => $quantity) {
            $finishedGood = $finishedGoods[$finishedGoodId];

            if ($quantity > $finishedGood->currentStock()) {
                throw ValidationException::withMessages([
                    'items' => "Jumlah terjual untuk \"{$finishedGood->name}\" melebihi stok yang tersedia.",
                ]);
            }
        }
    }

    private function buildLineItems(Collection $items, Collection $finishedGoods): Collection
    {
        return $items->map(function ($item) use ($finishedGoods) {
            $finishedGood = $finishedGoods[$item['finished_good_id']];
            $hppUnit = $finishedGood->avgCost();
            $sellTotal = $item['quantity'] * $item['sell_unit_price'];
            $hppTotal = $item['quantity'] * $hppUnit;

            return [
                'finished_good_id' => $finishedGood->id,
                'quantity' => $item['quantity'],
                'sell_unit_price' => $item['sell_unit_price'],
                'sell_total' => $sellTotal,
                'hpp_unit' => $hppUnit,
                'hpp_total' => $hppTotal,
                'margin_total' => $sellTotal - $hppTotal,
            ];
        });
    }
}
