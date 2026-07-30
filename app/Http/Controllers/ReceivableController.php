<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ReceivableController extends Controller
{
    /**
     * Daftar piutang, dikelompokkan per pelanggan — pertanyaan yang sebenarnya dijawab laporan ini
     * adalah "siapa yang masih berutang ke saya, berapa, dan sudah berapa lama".
     */
    public function __invoke()
    {
        $unpaid = Auth::user()->sales()
            ->with(['customer:id,name,phone', 'salesChannel:id,name'])
            ->withSum('payments', 'amount')
            ->orderBy('date')
            ->get()
            ->filter(fn (Sale $sale) => ! $sale->isPaidOff())
            ->values();

        $customers = $unpaid
            ->groupBy(fn (Sale $sale) => $sale->customer->name ?? 'Tanpa Pelanggan')
            ->map(fn ($sales, $name) => [
                'name' => $name,
                'phone' => $sales->first()->customer->phone ?? null,
                'outstanding' => $sales->sum(fn (Sale $sale) => $sale->amountOwed()),
                'sales' => $sales->map(fn (Sale $sale) => [
                    'id' => $sale->id,
                    'date' => $sale->date->toDateString(),
                    'channel' => $sale->salesChannel->name,
                    'total' => $sale->receivableTotal(),
                    'paid' => $sale->totalPaid(),
                    'outstanding' => $sale->amountOwed(),
                    'age_days' => (int) $sale->date->diffInDays(now()),
                ])->values(),
            ])
            ->sortByDesc('outstanding')
            ->values();

        return Inertia::render('Receivable/Index', [
            'customers' => $customers,
            'totalOutstanding' => $customers->sum('outstanding'),
        ]);
    }
}
