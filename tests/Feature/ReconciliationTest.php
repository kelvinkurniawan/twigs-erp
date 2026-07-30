<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Laba Ditahan di Neraca adalah angka sisa (aset - kewajiban - modal), sedangkan Laba Bersih
 * dihitung terpisah dari pendapatan dikurangi beban. Keduanya WAJIB sama. Kalau beda, ada nilai
 * yang keluar dari aset tanpa pernah diakui sebagai beban — dan selisihnya tidak akan terlihat
 * sampai ada yang mencocokkan manual.
 */
class ReconciliationTest extends TestCase
{
    use RefreshDatabase;

    private function retainedEarnings(User $user): float
    {
        $page = $this->actingAs($user)->get(route('balance-sheet.index'))
            ->assertOk()
            ->viewData('page');

        return (float) $page['props']['retainedEarnings'];
    }

    private function netProfit(User $user): float
    {
        $page = $this->actingAs($user)->get(route('profit-loss.index'))
            ->assertOk()
            ->viewData('page');

        return (float) $page['props']['netProfit'];
    }

    private function assertReconciles(User $user, string $context): void
    {
        $this->assertEqualsWithDelta(
            $this->netProfit($user),
            $this->retainedEarnings($user),
            0.01,
            "Laba Ditahan tidak sama dengan Laba Bersih setelah: {$context}"
        );
    }

    public function test_retained_earnings_always_equals_net_profit(): void
    {
        $user = User::factory()->create();
        $bank = $user->bankAccounts()->create([
            'bank_name' => 'BCA', 'account_holder' => 'Owner', 'account_number' => '1',
            'opening_balance' => 250000,
        ]);
        $user->businessCapitals()->create([
            'bank_account_id' => $bank->id, 'source' => 'Owner',
            'amount' => 1000000, 'date' => now()->toDateString(), 'notes' => null,
        ])->cashflow()->create([
            'user_id' => $user->id, 'bank_account_id' => $bank->id, 'date' => now()->toDateString(),
            'type' => 'in', 'source' => 'capital', 'category' => 'Modal Usaha', 'amount' => 1000000,
        ]);

        $this->assertReconciles($user, 'modal disetor');

        // beli bahan mentah
        $material = $user->rawMaterials()->create(['name' => 'Kain', 'unit' => 'm']);
        $this->actingAs($user)->post(route('raw-material-purchases.store'), [
            'bank_account_id' => $bank->id, 'raw_material_id' => $material->id,
            'quantity' => 30, 'unit_price' => 50000, 'date' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertReconciles($user, 'pembelian bahan mentah');

        $category = $user->productCategories()->create(['name' => 'Celana', 'weight' => 1]);
        $pendekCategory = $user->productCategories()->create(['name' => 'Celana Pendek', 'weight' => 0.7]);
        $biasa = $user->finishedGoods()->create([
            'name' => 'Celana Biasa', 'unit' => 'pcs', 'sell_price' => 200000,
            'product_category_id' => $category->id,
        ]);
        $pendek = $user->finishedGoods()->create([
            'name' => 'Celana Pendek', 'unit' => 'pcs', 'sell_price' => 120000,
            'product_category_id' => $pendekCategory->id,
        ]);

        // produksi 1: selesai, multi barang jadi, dibayar sebagian
        $done = $this->startProduction($user, $material, 9);
        $this->pay($user, $done, $bank, 60000);
        $this->actingAs($user)->patch(route('productions.complete', $done), [
            'items' => [
                ['finished_good_id' => $biasa->id, 'quantity_produced' => 2, 'vendor_cost' => 60000],
                ['finished_good_id' => $pendek->id, 'quantity_produced' => 3, 'vendor_cost' => 40000],
            ],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertReconciles($user, 'produksi selesai multi barang jadi');

        // pembayaran menyusul setelah produksi selesai — HPP naik, Neraca harus ikut
        $this->pay($user, $done, $bank, 40000);
        $this->assertReconciles($user, 'pembayaran menyusul setelah selesai');

        // produksi 2: masih diproses (barang dalam proses)
        $wip = $this->startProduction($user, $material, 6);
        $this->pay($user, $wip, $bank, 15000);
        $this->assertReconciles($user, 'produksi masih diproses');

        // produksi 3: dibatalkan — bahan hangus, jadi kerugian
        $cancelled = $this->startProduction($user, $material, 4);
        $this->pay($user, $cancelled, $bank, 5000);
        $this->actingAs($user)->patch(route('productions.cancel', $cancelled))->assertRedirect();

        $this->assertReconciles($user, 'produksi dibatalkan');

        // penjualan
        $channel = $user->salesChannels()->create(['name' => 'Toko', 'fee_percentage' => 5]);
        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bank->id, 'sales_channel_id' => $channel->id,
            'date' => now()->toDateString(),
            'items' => [
                ['finished_good_id' => $biasa->id, 'quantity' => 1, 'sell_unit_price' => 200000],
                ['finished_good_id' => $pendek->id, 'quantity' => 2, 'sell_unit_price' => 120000],
            ],
        ])->assertRedirect();

        $this->assertReconciles($user, 'penjualan');

        // beban operasional
        $this->actingAs($user)->post(route('operational-expenses.store'), [
            'bank_account_id' => $bank->id, 'operational_category_id' => $user->operationalCategories()
                ->create(['name' => 'Listrik'])->id,
            'amount' => 75000, 'date' => now()->toDateString(), 'description' => 'Listrik',
        ])->assertRedirect();

        $this->assertReconciles($user, 'beban operasional');

        // produksi lagi dengan biaya berbeda supaya avgCost bergeser SETELAH ada penjualan —
        // ini persis kondisi yang dulu bikin Neraca dan Laba Rugi lari
        $second = $this->startProduction($user, $material, 4);
        $this->pay($user, $second, $bank, 200000);
        $this->actingAs($user)->patch(route('productions.complete', $second), [
            'items' => [['finished_good_id' => $biasa->id, 'quantity_produced' => 2]],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertReconciles($user, 'produksi baru menggeser avgCost setelah penjualan');

        // penjualan kredit: barang keluar, uang belum diterima
        $customer = $user->customers()->create(['name' => 'Bu Sri']);
        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bank->id, 'sales_channel_id' => $channel->id,
            'customer_id' => $customer->id, 'date' => now()->toDateString(),
            'paid_amount' => 0,
            'items' => [['finished_good_id' => $biasa->id, 'quantity' => 1, 'sell_unit_price' => 250000]],
        ])->assertRedirect();

        $credit = $user->sales()->latest('id')->first();
        $this->assertEqualsWithDelta(250000, $credit->amountOwed(), 0.01);
        $this->assertReconciles($user, 'penjualan kredit belum dibayar');

        // dicicil sebagian
        $this->actingAs($user)->post(route('sales.payments.store', $credit), [
            'bank_account_id' => $bank->id, 'amount' => 100000, 'paid_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertEqualsWithDelta(150000, $credit->fresh()->amountOwed(), 0.01);
        $this->assertReconciles($user, 'piutang dicicil sebagian');

        // dilunasi
        $this->actingAs($user)->post(route('sales.payments.store', $credit), [
            'bank_account_id' => $bank->id, 'amount' => 150000, 'paid_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->assertTrue($credit->fresh()->isPaidOff());
        $this->assertReconciles($user, 'piutang lunas');
    }

    public function test_payment_cannot_exceed_outstanding_receivable(): void
    {
        [$user, $bank, $good, $channel] = $this->minimalSaleFixture();

        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bank->id, 'sales_channel_id' => $channel->id,
            'date' => now()->toDateString(), 'paid_amount' => 0,
            'items' => [['finished_good_id' => $good->id, 'quantity' => 1, 'sell_unit_price' => 100000]],
        ])->assertRedirect();

        $sale = $user->sales()->latest('id')->first();

        $this->actingAs($user)->post(route('sales.payments.store', $sale), [
            'bank_account_id' => $bank->id, 'amount' => 150000, 'paid_at' => now()->toDateString(),
        ])->assertSessionHasErrors('amount');

        $this->assertEqualsWithDelta(0, $sale->fresh()->totalPaid(), 0.01);
    }

    public function test_cash_sale_is_recorded_as_a_full_payment(): void
    {
        [$user, $bank, $good, $channel] = $this->minimalSaleFixture();

        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bank->id, 'sales_channel_id' => $channel->id,
            'date' => now()->toDateString(),
            'items' => [['finished_good_id' => $good->id, 'quantity' => 1, 'sell_unit_price' => 100000]],
        ])->assertRedirect();

        $sale = $user->sales()->latest('id')->first();

        $this->assertTrue($sale->isPaidOff());
        $this->assertSame(1, $sale->payments()->count());
        $this->assertEqualsWithDelta(0, $user->receivableValue(), 0.01);
    }

    public function test_receivable_pages_render(): void
    {
        [$user, $bank, $good, $channel] = $this->minimalSaleFixture();
        $customer = $user->customers()->create(['name' => 'Bu Sri']);

        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bank->id, 'sales_channel_id' => $channel->id,
            'customer_id' => $customer->id, 'date' => now()->toDateString(), 'paid_amount' => 20000,
            'items' => [['finished_good_id' => $good->id, 'quantity' => 1, 'sell_unit_price' => 100000]],
        ])->assertRedirect();

        $sale = $user->sales()->latest('id')->first();

        $this->actingAs($user)->get(route('receivables.index'))->assertOk();
        $this->actingAs($user)->get(route('sales.index'))->assertOk();
        $this->actingAs($user)->get(route('sales.show', $sale))->assertOk();
        $this->actingAs($user)->get(route('sales.create'))->assertOk();
        $this->actingAs($user)->get(route('profit-loss.index'))->assertOk();

        $this->assertEqualsWithDelta(80000, $user->receivableValue(), 0.01);
    }

    /** @return array{0: User, 1: mixed, 2: mixed, 3: mixed} */
    private function minimalSaleFixture(): array
    {
        $user = User::factory()->create();
        $bank = $user->bankAccounts()->create([
            'bank_name' => 'BCA', 'account_holder' => 'Owner', 'account_number' => '1', 'opening_balance' => 0,
        ]);
        $category = $user->productCategories()->create(['name' => 'Umum', 'weight' => 1]);
        $good = $user->finishedGoods()->create([
            'name' => 'Kaos', 'unit' => 'pcs', 'product_category_id' => $category->id,
        ]);
        $good->purchases()->create([
            'user_id' => $user->id, 'bank_account_id' => $bank->id, 'date' => now()->toDateString(),
            'quantity' => 5, 'total_price' => 250000, 'unit_cost' => 50000,
        ]);
        $channel = $user->salesChannels()->create(['name' => 'Toko', 'fee_percentage' => 0]);

        return [$user, $bank, $good, $channel];
    }

    private function startProduction(User $user, $material, float $quantityUsed)
    {
        $this->actingAs($user)->post(route('productions.store'), [
            'raw_material_id' => $material->id,
            'quantity_used' => $quantityUsed,
            'date' => now()->toDateString(),
        ])->assertRedirect();

        return $user->productions()->latest('id')->first();
    }

    private function pay(User $user, $production, $bank, float $amount): void
    {
        $this->actingAs($user)->post(route('productions.payments.store', $production), [
            'bank_account_id' => $bank->id,
            'amount' => $amount,
            'paid_at' => now()->toDateString(),
        ])->assertRedirect();
    }
}
