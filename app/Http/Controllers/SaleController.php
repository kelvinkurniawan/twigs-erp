<?php

namespace App\Http\Controllers;

use App\Http\Requests\PaySaleRequest;
use App\Http\Requests\StoreSaleRequest;
use App\Models\FinishedGood;
use App\Models\Sale;
use App\Models\SalePayment;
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
                ->with(['bankAccount:id,bank_name', 'customer:id,name', 'salesChannel:id,name', 'items.finishedGood:id,name,unit', 'payments:id,sale_id,amount'])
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
            'payments' => fn ($query) => $query->with('bankAccount:id,bank_name')->latest('paid_at')->latest('id'),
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

            // Uang yang diterima saat penjualan dicatat. Default lunas; kalau pelanggan ambil
            // barang dulu, sisanya jadi piutang dan dicicil lewat pay().
            $receivable = $sale->receivableTotal();
            $paid = $request->validated('paid_amount') === null
                ? $receivable
                : (float) $request->validated('paid_amount');

            if ($paid > $receivable + 0.005) {
                throw ValidationException::withMessages([
                    'paid_amount' => 'Uang diterima melebihi total yang harus dibayar.',
                ]);
            }

            if ($paid > 0) {
                $this->recordPayment($sale, [
                    'bank_account_id' => $sale->bank_account_id,
                    'amount' => $paid,
                    'paid_at' => $sale->date,
                    'notes' => null,
                ]);
            }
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
        $paidBefore = $sale->totalPaid();
        $receivableBefore = $sale->receivableTotal();

        DB::transaction(function () use ($request, $sale, $paidBefore, $receivableBefore) {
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

            // ponytail: kalau penjualan ini tunai lunas dengan satu pembayaran, ikutkan
            // pembayarannya ke total yang baru — itu kasus terbanyak saat mengedit. Penjualan
            // kredit atau yang sudah dicicil tidak disentuh; kalau totalnya turun di bawah yang
            // sudah dibayar, pengguna diminta membetulkan pembayarannya sendiri.
            $payments = $sale->payments()->get();
            $paid = (float) $payments->sum('amount');
            $receivable = $sale->receivableTotal();

            if ($payments->count() === 1 && abs($paid - $paidBefore) < 0.005 && abs($paidBefore - $receivableBefore) < 0.005) {
                $payment = $payments->first();
                $payment->update(['amount' => $receivable, 'paid_at' => $sale->date]);
                $payment->cashflow()->update([
                    'bank_account_id' => $sale->bank_account_id,
                    'date' => $sale->date,
                    'category' => "Penjualan - {$salesChannel->name}",
                    'amount' => $receivable,
                    'description' => $sale->notes,
                ]);
            } elseif ($paid > $receivable + 0.005) {
                throw ValidationException::withMessages([
                    'items' => 'Total penjualan jadi lebih kecil dari uang yang sudah diterima. Betulkan dulu riwayat pembayarannya.',
                ]);
            }
        });

        return redirect()->route('sales.show', $sale);
    }

    public function destroy(Sale $sale)
    {
        $sale->delete();

        return redirect()->route('sales.index');
    }

    public function pay(PaySaleRequest $request, Sale $sale)
    {
        $this->assertNotOverpaying($sale, (float) $request->validated('amount'));

        DB::transaction(fn () => $this->recordPayment($sale, $request->validated()));

        return redirect()->route('sales.show', $sale);
    }

    public function updatePayment(PaySaleRequest $request, Sale $sale, SalePayment $payment)
    {
        abort_if($payment->sale_id !== $sale->id, 404);

        $this->assertNotOverpaying($sale, (float) $request->validated('amount') - (float) $payment->amount);

        DB::transaction(function () use ($request, $sale, $payment) {
            $payment->update($request->validated());

            $payment->cashflow()->update([
                'bank_account_id' => $payment->bank_account_id,
                'date' => $payment->paid_at,
                'category' => $this->paymentCategory($sale),
                'amount' => $payment->amount,
                'description' => $payment->notes,
            ]);
        });

        return redirect()->route('sales.show', $sale);
    }

    public function destroyPayment(Sale $sale, SalePayment $payment)
    {
        abort_if($payment->sale_id !== $sale->id, 404);

        // cashflow-nya ikut terhapus lewat cascade di kolom cashflows.sale_payment_id
        $payment->delete();

        return redirect()->route('sales.show', $sale);
    }

    /**
     * Setiap penerimaan uang selalu berpasangan dengan satu baris cashflow, jadi saldo rekening
     * dan piutang tidak mungkin lari.
     */
    private function recordPayment(Sale $sale, array $attributes): void
    {
        $payment = $sale->payments()->create($attributes);

        $payment->cashflow()->create([
            'user_id' => $sale->user_id,
            'bank_account_id' => $payment->bank_account_id,
            'sale_id' => $sale->id,
            'date' => $payment->paid_at,
            'type' => 'in',
            'source' => 'sale',
            'category' => $this->paymentCategory($sale),
            'amount' => $payment->amount,
            'description' => $payment->notes ?? $sale->notes,
        ]);
    }

    private function paymentCategory(Sale $sale): string
    {
        return 'Penjualan - '.$sale->salesChannel->name;
    }

    private function assertNotOverpaying(Sale $sale, float $delta): void
    {
        if ($delta > $sale->amountOwed() + 0.005) {
            throw ValidationException::withMessages([
                'amount' => 'Jumlah melebihi sisa piutang penjualan ini.',
            ]);
        }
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
