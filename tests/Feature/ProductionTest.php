<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductionTest extends TestCase
{
    use RefreshDatabase;

    private function setupFixture(): array
    {
        $user = User::factory()->create();
        $bankAccount = $user->bankAccounts()->create([
            'bank_name' => 'BCA',
            'account_holder' => 'Owner',
            'account_number' => '123',
            'opening_balance' => 0,
        ]);
        $rawMaterial = $user->rawMaterials()->create(['name' => 'Kain', 'unit' => 'kg']);
        $category = $user->productCategories()->create(['name' => 'Umum', 'weight' => 1]);
        $finishedGood = $user->finishedGoods()->create([
            'name' => 'Kaos', 'unit' => 'pcs', 'product_category_id' => $category->id,
        ]);

        return [$user, $bankAccount, $rawMaterial, $finishedGood];
    }

    public function test_pay_accumulates_total_paid_and_derives_cost_per_unit(): void
    {
        [$user, $bankAccount, $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 5,
            'material_unit_cost' => 10000,
            'material_cost_total' => 50000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($user)->post(route('productions.payments.store', $production), [
            'bank_account_id' => $bankAccount->id,
            'amount' => 30000,
            'paid_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->actingAs($user)->post(route('productions.payments.store', $production), [
            'bank_account_id' => $bankAccount->id,
            'amount' => 20000,
            'paid_at' => now()->toDateString(),
        ])->assertRedirect();

        $production->refresh();
        $this->assertEqualsWithDelta(50000, $production->totalPaid(), 0.01);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity_produced' => 10],
            ],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $production->refresh();
        // satu baris output -> porsinya 100%: (50000 + 50000) / 10
        $this->assertEqualsWithDelta(10000, $production->costBreakdown()->first()['cost_per_unit'], 0.01);
    }

    public function test_cost_is_allocated_by_category_weight_and_manual_vendor_cost(): void
    {
        [$user, $bankAccount, $rawMaterial] = $this->setupFixture();

        $biasaCategory = $user->productCategories()->create(['name' => 'Celana Biasa', 'weight' => 1.0]);
        $pendekCategory = $user->productCategories()->create(['name' => 'Celana Pendek', 'weight' => 0.7]);
        $biasa = $user->finishedGoods()->create([
            'name' => 'Celana Biasa', 'unit' => 'pcs', 'product_category_id' => $biasaCategory->id,
        ]);
        $pendek = $user->finishedGoods()->create([
            'name' => 'Celana Pendek', 'unit' => 'pcs', 'product_category_id' => $pendekCategory->id,
        ]);

        // kain 9m @ Rp50.000 = Rp450.000
        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 9,
            'material_unit_cost' => 50000,
            'material_cost_total' => 450000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $production->payments()->create([
            'bank_account_id' => $bankAccount->id,
            'amount' => 100000,
            'paid_at' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [
                ['finished_good_id' => $biasa->id, 'quantity_produced' => 2, 'vendor_cost' => 60000],
                ['finished_good_id' => $pendek->id, 'quantity_produced' => 3, 'vendor_cost' => 40000],
            ],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $breakdown = $production->fresh()->costBreakdown()->keyBy('finished_good_id');

        // bobot: 2 x 1.0 = 2.0 dan 3 x 0.7 = 2.1, total 4.1
        $this->assertEqualsWithDelta(450000 * 2.0 / 4.1, $breakdown[$biasa->id]['material_cost'], 0.01);
        $this->assertEqualsWithDelta(450000 * 2.1 / 4.1, $breakdown[$pendek->id]['material_cost'], 0.01);

        // jasa dibagi menurut vendor_cost; karena dibayar persis sesuai kesepakatan,
        // hasilnya sama dengan angka yang diinput
        $this->assertEqualsWithDelta(60000, $breakdown[$biasa->id]['conversion_cost'], 0.01);
        $this->assertEqualsWithDelta(40000, $breakdown[$pendek->id]['conversion_cost'], 0.01);

        $this->assertEqualsWithDelta(139756.10, $breakdown[$biasa->id]['cost_per_unit'], 0.01);
        $this->assertEqualsWithDelta(90162.60, $breakdown[$pendek->id]['cost_per_unit'], 0.01);

        // tidak ada rupiah yang hilang atau tercipta di pembagian
        $this->assertEqualsWithDelta(550000, $breakdown->sum('total_cost'), 0.01);

        // dan tiap barang jadi hanya menyerap porsinya sendiri
        $this->assertEqualsWithDelta(139756.10, $biasa->avgCost(), 0.01);
        $this->assertEqualsWithDelta(90162.60, $pendek->avgCost(), 0.01);
        $this->assertEqualsWithDelta(2, $biasa->currentStock(), 0.01);
        $this->assertEqualsWithDelta(3, $pendek->currentStock(), 0.01);
    }

    public function test_partial_payment_only_allocates_what_was_actually_paid(): void
    {
        [$user, $bankAccount, $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 1,
            'material_unit_cost' => 0,
            'material_cost_total' => 0,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $production->payments()->create([
            'bank_account_id' => $bankAccount->id,
            'amount' => 50000,
            'paid_at' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity_produced' => 1, 'vendor_cost' => 100000],
            ],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        // vendor_cost 100.000 hanya jadi bobot — yang dibagi tetap 50.000 yang nyata dibayar
        $this->assertEqualsWithDelta(50000, $production->fresh()->costBreakdown()->sum('total_cost'), 0.01);
    }

    public function test_weight_is_frozen_at_completion(): void
    {
        [$user, , $rawMaterial] = $this->setupFixture();

        $category = $user->productCategories()->create(['name' => 'Celana Pendek', 'weight' => 0.7]);
        $good = $user->finishedGoods()->create([
            'name' => 'Celana Pendek', 'unit' => 'pcs', 'product_category_id' => $category->id,
        ]);

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 1,
            'material_unit_cost' => 10000,
            'material_cost_total' => 10000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [['finished_good_id' => $good->id, 'quantity_produced' => 2]],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $costBefore = $good->avgCost();
        $this->assertEqualsWithDelta(0.7, $production->items()->value('weight'), 0.0001);

        $category->update(['weight' => 0.6]);

        $this->assertEqualsWithDelta(0.7, $production->items()->value('weight'), 0.0001);
        $this->assertEqualsWithDelta($costBefore, $good->fresh()->avgCost(), 0.01);
    }

    public function test_update_cannot_reduce_output_below_what_has_been_sold(): void
    {
        [$user, $bankAccount, $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 1,
            'material_unit_cost' => 10000,
            'material_cost_total' => 10000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [['finished_good_id' => $finishedGood->id, 'quantity_produced' => 5]],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->sell($user, $bankAccount, $finishedGood, 4);

        $this->actingAs($user)->patch(route('productions.update', $production), [
            'items' => [['finished_good_id' => $finishedGood->id, 'quantity_produced' => 2]],
            'completed_at' => now()->toDateString(),
        ])->assertSessionHasErrors('items');

        // rollback: baris lama harus utuh
        $this->assertEqualsWithDelta(5, $production->items()->value('quantity_produced'), 0.01);
    }

    public function test_update_rolls_back_when_an_output_line_is_removed_entirely(): void
    {
        [$user, $bankAccount, $rawMaterial, $finishedGood] = $this->setupFixture();

        $other = $user->finishedGoods()->create([
            'name' => 'Celana', 'unit' => 'pcs',
            'product_category_id' => $user->productCategories()->value('id'),
        ]);

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 1,
            'material_unit_cost' => 10000,
            'material_cost_total' => 10000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity_produced' => 5],
                ['finished_good_id' => $other->id, 'quantity_produced' => 5],
            ],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->sell($user, $bankAccount, $other, 1);

        $this->actingAs($user)->patch(route('productions.update', $production), [
            'items' => [['finished_good_id' => $finishedGood->id, 'quantity_produced' => 5]],
            'completed_at' => now()->toDateString(),
        ])->assertSessionHasErrors('items');

        $this->assertSame(2, $production->items()->count());
    }

    public function test_duplicate_finished_good_lines_are_rejected(): void
    {
        [$user, , $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 1,
            'material_unit_cost' => 0,
            'material_cost_total' => 0,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity_produced' => 1],
                ['finished_good_id' => $finishedGood->id, 'quantity_produced' => 2],
            ],
            'completed_at' => now()->toDateString(),
        ])->assertSessionHasErrors('items.0.finished_good_id');

        $this->assertSame('in_progress', $production->fresh()->status);
    }

    public function test_amount_owed_reflects_agreed_vendor_cost_minus_paid(): void
    {
        [$user, $bankAccount, $rawMaterial] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 5,
            'material_unit_cost' => 10000,
            'material_cost_total' => 50000,
            'agreed_vendor_cost' => 100000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->assertEqualsWithDelta(100000, $production->amountOwed(), 0.01);

        $production->payments()->create([
            'bank_account_id' => $bankAccount->id,
            'amount' => 40000,
            'paid_at' => now()->toDateString(),
        ]);

        $production->refresh();
        $this->assertEqualsWithDelta(60000, $production->amountOwed(), 0.01);

        $production->update(['status' => 'cancelled']);
        $this->assertSame(0.0, $production->amountOwed());
    }

    public function test_amount_owed_is_zero_without_agreed_vendor_cost(): void
    {
        [$user, , $rawMaterial] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 5,
            'material_unit_cost' => 10000,
            'material_cost_total' => 50000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->assertSame(0.0, $production->amountOwed());
    }

    public function test_pages_render_with_multi_output_props(): void
    {
        [$user, , $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'quantity_used' => 1,
            'material_unit_cost' => 10000,
            'material_cost_total' => 10000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($user)->patch(route('productions.complete', $production), [
            'items' => [['finished_good_id' => $finishedGood->id, 'quantity_produced' => 2]],
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $this->actingAs($user)->get(route('productions.index'))->assertOk();
        $this->actingAs($user)->get(route('productions.show', $production))->assertOk();
        $this->actingAs($user)->get(route('product-categories.index'))->assertOk();
        $this->actingAs($user)->get(route('finished-goods.index'))->assertOk();
        $this->actingAs($user)->get(route('finished-goods.show', $finishedGood))->assertOk();
        $this->actingAs($user)->get(route('balance-sheet.index'))->assertOk();
        $this->actingAs($user)->get(route('dashboard'))->assertOk();
    }

    private function sell($user, $bankAccount, $finishedGood, float $quantity): void
    {
        $channel = $user->salesChannels()->firstOrCreate(['name' => 'Toko'], ['fee_percentage' => 0]);

        $user->sales()->create([
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $channel->id,
            'date' => now()->toDateString(),
            'sell_total' => 0, 'hpp_total' => 0, 'fee_total' => 0, 'margin_total' => 0,
        ])->items()->create([
            'finished_good_id' => $finishedGood->id,
            'quantity' => $quantity,
            'sell_unit_price' => 0, 'sell_total' => 0,
            'hpp_unit' => 0, 'hpp_total' => 0, 'margin_total' => 0,
        ]);
    }
}
