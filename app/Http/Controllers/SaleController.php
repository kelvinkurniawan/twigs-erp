<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSaleRequest;
use App\Models\FinishedGood;
use App\Models\Sale;
use App\Models\SalesChannel;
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
        ]);

        return Inertia::render('Sale/Show', [
            'sale' => $sale,
        ]);
    }

    public function store(StoreSaleRequest $request)
    {
        DB::transaction(function () use ($request) {
            $items = collect($request->validated('items'));
            $finishedGoods = FinishedGood::whereIn('id', $items->pluck('finished_good_id')->unique())
                ->get()
                ->keyBy('id');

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

            $lineItems = $items->map(function ($item) use ($finishedGoods) {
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

            $salesChannel = SalesChannel::findOrFail($request->validated('sales_channel_id'));
            $sellTotal = $lineItems->sum('sell_total');
            $feeTotal = round($sellTotal * $salesChannel->fee_percentage / 100, 2);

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

    public function destroy(Sale $sale)
    {
        $sale->delete();

        return redirect()->route('sales.index');
    }
}
