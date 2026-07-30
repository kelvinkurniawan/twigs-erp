<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSaleReturnRequest;
use App\Models\FinishedGood;
use App\Models\Sale;
use App\Models\SaleReturn;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaleReturnController extends Controller
{
    public function store(StoreSaleReturnRequest $request, Sale $sale)
    {
        DB::transaction(function () use ($request, $sale) {
            $saleItem = $sale->items()->findOrFail($request->validated('sale_item_id'));

            $alreadyReturned = (float) SaleReturn::where('sale_item_id', $saleItem->id)->sum('returned_quantity');
            $returnedQuantity = (float) $request->validated('returned_quantity');

            if ($alreadyReturned + $returnedQuantity > $saleItem->quantity) {
                throw ValidationException::withMessages([
                    'returned_quantity' => 'Jumlah retur melebihi jumlah yang terjual.',
                ]);
            }

            $returnedValue = $returnedQuantity * $saleItem->sell_unit_price;

            $replacementGoodId = $request->validated('replacement_finished_good_id');
            $replacementValue = 0;
            $replacementHppUnit = null;

            if ($replacementGoodId) {
                $replacementGood = FinishedGood::findOrFail($replacementGoodId);
                $replacementQuantity = (float) $request->validated('replacement_quantity');

                if ($replacementQuantity > $replacementGood->currentStock()) {
                    throw ValidationException::withMessages([
                        'replacement_quantity' => 'Stok barang pengganti tidak cukup.',
                    ]);
                }

                $replacementValue = $replacementQuantity * (float) $request->validated('replacement_sell_unit_price');
                // HPP barang pengganti dibekukan di sini, sama seperti sale_items.hpp_unit saat penjualan
                $replacementHppUnit = $replacementGood->avgCost();
            }

            $priceDifference = $replacementValue - $returnedValue;

            $saleReturn = Auth::user()->saleReturns()->create([
                'sale_item_id' => $saleItem->id,
                'returned_quantity' => $returnedQuantity,
                'replacement_finished_good_id' => $replacementGoodId,
                'replacement_quantity' => $request->validated('replacement_quantity'),
                'replacement_sell_unit_price' => $request->validated('replacement_sell_unit_price'),
                'replacement_hpp_unit' => $replacementHppUnit,
                'price_difference' => $priceDifference,
                'bank_account_id' => $request->validated('bank_account_id'),
                'date' => $request->validated('date'),
                'reason' => $request->validated('reason'),
                'notes' => $request->validated('notes'),
            ]);

            if ($priceDifference != 0) {
                $saleReturn->cashflow()->create([
                    'user_id' => Auth::id(),
                    'bank_account_id' => $saleReturn->bank_account_id,
                    'date' => $saleReturn->date,
                    'type' => $priceDifference > 0 ? 'in' : 'out',
                    'source' => 'sale_return',
                    'category' => 'Retur/Tukar Penjualan',
                    'amount' => abs($priceDifference),
                    'description' => $saleReturn->notes,
                ]);
            }
        });

        return redirect()->route('sales.show', $sale);
    }

    public function destroy(Sale $sale, SaleReturn $saleReturn)
    {
        abort_if($saleReturn->saleItem->sale_id !== $sale->id, 404);

        $saleReturn->delete();

        return redirect()->route('sales.show', $sale);
    }
}
