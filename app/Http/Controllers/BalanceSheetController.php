<?php

namespace App\Http\Controllers;

use App\Models\BankAccount;
use App\Models\BusinessCapital;
use App\Models\Cashflow;
use App\Models\FinishedGood;
use App\Models\Production;
use App\Models\RawMaterial;
use App\Models\Sale;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BalanceSheetController extends Controller
{
    // ponytail: single-entry computed report (masih cash-basis, tanpa jurnal berpasangan) —
    // upgrade ke double-entry bookkeeping penuh kalau butuh laporan yang lebih rinci.
    //
    // Laba Ditahan di sini adalah angka SISA (aset - kewajiban - modal), bukan akumulasi laba
    // yang dihitung terpisah. Karena itu ia wajib sama persis dengan Laba Bersih di Laba Rugi;
    // kalau beda, artinya ada nilai yang bocor — keluar dari aset tanpa pernah jadi beban.
    // Lihat ReconciliationTest yang mengunci kesamaan itu.
    //
    // Tiap baris membawa 'details' dengan bentuk yang seragam ({name, value, note}) supaya
    // frontend cukup punya satu modal untuk semuanya. Rincian selalu menjumlah ke 'balance'
    // barisnya — kalau tidak, ada yang salah di perhitungannya.
    public function index()
    {
        $user = Auth::user();

        $cashItems = $user->bankAccounts()->get()
            ->map(fn (BankAccount $account) => [
                'name' => $account->bank_name.' - '.$account->account_holder,
                'balance' => $account->currentBalance(),
                'details' => $this->cashDetails($account),
            ]);

        // Persediaan dinilai dengan dasar SNAPSHOT: yang pernah masuk dikurangi yang sudah
        // dibebankan. Bukan stok x harga rata-rata terkini — cara itu menilai ulang barang yang
        // sudah keluar dengan harga baru, sehingga tidak lagi cocok dengan HPP di Laba Rugi.
        $rawMaterials = $user->rawMaterials()->orderBy('name')->get();
        $finishedGoods = $user->finishedGoods()->orderBy('name')->get();
        $inProgress = $user->productions()->where('status', 'in_progress')
            ->with('rawMaterial:id,name,unit')->withSum('payments', 'amount')->orderBy('date')->get();

        $inventoryItems = collect([
            [
                'name' => 'Bahan Mentah',
                'balance' => $rawMaterials->sum(fn (RawMaterial $material) => $material->inventoryValue()),
                'details' => $rawMaterials->map(fn (RawMaterial $material) => [
                    'name' => $material->name,
                    'value' => $material->inventoryValue(),
                    'note' => 'sisa stok '.$this->number($material->currentStock()).' '.$material->unit
                        .' · dibeli '.$this->rupiah((float) $material->purchases()->sum('total_price'))
                        .' · terpakai '.$this->rupiah((float) $material->productions()->sum('material_cost_total')),
                ])->values(),
            ],
            [
                'name' => 'Barang Dalam Proses',
                'balance' => $user->workInProcessValue(),
                'details' => $inProgress->map(fn (Production $production) => [
                    'name' => 'Produksi #'.$production->id.' · '.$production->rawMaterial->name,
                    'value' => (float) $production->material_cost_total + $production->totalPaid(),
                    'note' => 'mulai '.$production->date->format('d/m/Y')
                        .' · bahan '.$this->rupiah((float) $production->material_cost_total)
                        .' · dibayar '.$this->rupiah($production->totalPaid()),
                ])->values(),
            ],
            [
                'name' => 'Barang Jadi',
                'balance' => $finishedGoods->sum(fn (FinishedGood $good) => $good->inventoryValue()),
                'details' => $finishedGoods->map(fn (FinishedGood $good) => [
                    'name' => $good->name,
                    'value' => $good->inventoryValue(),
                    'note' => 'sisa stok '.$this->number($good->currentStock()).' '.$good->unit
                        .' · masuk '.$this->rupiah($good->inboundValue())
                        .' · HPP dibebankan '.$this->rupiah($good->costOfGoodsSoldValue()),
                ])->values(),
            ],
        ]);

        // Piutang: barang sudah keluar tapi uangnya masih di tangan pelanggan. Pasangan aset dari
        // pendapatan yang sudah diakui di Laba Rugi.
        $unpaidSales = $user->sales()->with('customer:id,name')->withSum('payments', 'amount')->orderBy('date')->get()
            ->filter(fn (Sale $sale) => ! $sale->isPaidOff())
            ->values();

        $receivableItems = collect([[
            'name' => 'Piutang Pelanggan',
            'balance' => $unpaidSales->sum(fn (Sale $sale) => $sale->amountOwed()),
            'details' => $unpaidSales->map(fn (Sale $sale) => [
                'name' => ($sale->customer->name ?? 'Tanpa pelanggan').' · Penjualan #'.$sale->id,
                'value' => $sale->amountOwed(),
                'note' => $sale->date->format('d/m/Y')
                    .' · nilai '.$this->rupiah($sale->receivableTotal())
                    .' · dibayar '.$this->rupiah($sale->totalPaid()),
            ])->values(),
        ]]);

        $assetGroups = collect([
            ['name' => 'Kas', 'items' => $cashItems, 'total' => $cashItems->sum('balance')],
            ['name' => 'Piutang', 'items' => $receivableItems, 'total' => $receivableItems->sum('balance')],
            ['name' => 'Persediaan', 'items' => $inventoryItems, 'total' => $inventoryItems->sum('balance')],
        ]);

        $totalAssets = $assetGroups->sum('total');

        // BusinessCapital(source=Loan) adalah utang, bukan modal — dipisah ke Liabilities.
        $capitals = $user->businessCapitals()->orderBy('date')->get();
        $loans = $capitals->where('source', 'Loan');
        $equity = $capitals->where('source', '!=', 'Loan');

        // Saldo awal rekening adalah uang yang sudah ada sebelum pencatatan dimulai; lawannya
        // adalah modal yang disetor pemilik. Tanpa pos ini, nilainya menumpuk di laba ditahan
        // seolah-olah keuntungan.
        $openingBalance = (float) $user->bankAccounts()->sum('opening_balance');

        // Utang produksi ke vendor sengaja TIDAK dimunculkan: HPP di laporan ini memakai uang
        // yang benar-benar dibayar (dasar kas), jadi biaya yang belum dibayar juga belum diakui.
        // Menampilkannya sebagai kewajiban akan membuat laporan setengah akrual dan memecah
        // identitas neraca. Sisa utang per produksi tetap terlihat di halaman detail produksi.
        $liabilityItems = collect([
            [
                'name' => 'Pinjaman (Modal)',
                'balance' => (float) $loans->sum('amount'),
                'details' => $loans->map(fn (BusinessCapital $capital) => [
                    'name' => $capital->notes ?: 'Pinjaman',
                    'value' => (float) $capital->amount,
                    'note' => $capital->date->format('d/m/Y'),
                ])->values(),
            ],
        ]);

        $liabilityGroups = collect([
            ['name' => 'Utang Usaha', 'items' => $liabilityItems, 'total' => $liabilityItems->sum('balance')],
        ]);

        $totalLiabilities = $liabilityGroups->sum('total');
        $totalCapital = (float) $equity->sum('amount') + $openingBalance;
        $retainedEarnings = $totalAssets - $totalLiabilities - $totalCapital;

        $equityItems = collect([
            [
                'name' => 'Modal Usaha',
                'balance' => $totalCapital,
                'details' => $equity->map(fn (BusinessCapital $capital) => [
                    'name' => $capital->source.($capital->notes ? ' · '.$capital->notes : ''),
                    'value' => (float) $capital->amount,
                    'note' => $capital->date->format('d/m/Y'),
                ])->push([
                    'name' => 'Saldo Awal Rekening',
                    'value' => $openingBalance,
                    'note' => 'uang yang sudah ada sebelum pencatatan dimulai',
                ])->values(),
            ],
            [
                'name' => 'Laba Ditahan',
                'balance' => $retainedEarnings,
                'details' => $this->retainedEarningsDetails(),
            ],
        ]);

        return Inertia::render('BalanceSheet/Index', [
            'assetGroups' => $assetGroups,
            'totalAssets' => $totalAssets,
            'liabilityGroups' => $liabilityGroups,
            'totalLiabilities' => $totalLiabilities,
            'equityItems' => $equityItems,
            'totalCapital' => $totalCapital,
            'retainedEarnings' => $retainedEarnings,
        ]);
    }

    /**
     * Saldo awal, lalu mutasi bersih per kategori. Jumlahnya sama dengan currentBalance().
     */
    private function cashDetails(BankAccount $account)
    {
        $movements = $account->cashflows()
            ->selectRaw('category, sum(case when type = ? then amount else -amount end) as total', ['in'])
            ->groupBy('category')
            ->orderByRaw('sum(case when type = ? then amount else -amount end) desc', ['in'])
            ->get()
            ->map(fn ($row) => [
                'name' => $row->category,
                'value' => (float) $row->total,
                'note' => (float) $row->total >= 0 ? 'masuk' : 'keluar',
            ]);

        return collect([[
            'name' => 'Saldo Awal',
            'value' => (float) $account->opening_balance,
            'note' => null,
        ]])->concat($movements)->values();
    }

    /**
     * Laba ditahan adalah angka sisa, tapi isinya harus sama dengan Laba Rugi. Rincian ini
     * memakai komponen yang sama persis dengan ProfitLossController.
     */
    private function retainedEarningsDetails()
    {
        $user = Auth::user();

        $revenue = $user->revenue();

        $operational = (float) Cashflow::where('user_id', $user->id)
            ->where('type', 'out')
            ->whereNotIn('source', ['raw_material_purchase', 'finished_goods_purchase', 'production'])
            ->sum('amount');

        return collect([
            ['name' => 'Pendapatan', 'value' => $revenue, 'note' => null],
            ['name' => 'Harga Pokok Penjualan', 'value' => -$user->costOfGoodsSold(), 'note' => null],
            ['name' => 'Kerugian Produksi Dibatalkan', 'value' => -$user->cancelledProductionLoss(), 'note' => 'bahan hangus karena produksi dibatalkan'],
            ['name' => 'Beban Operasional', 'value' => -$operational, 'note' => null],
        ])->reject(fn (array $row) => $row['value'] == 0.0)->values();
    }

    private function rupiah(float $value): string
    {
        return 'Rp'.number_format($value, 0, ',', '.');
    }

    private function number(float $value): string
    {
        return rtrim(rtrim(number_format($value, 2, ',', '.'), '0'), ',');
    }
}
