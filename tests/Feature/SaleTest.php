<?php

namespace Tests\Feature;

use App\Models\Cashflow;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaleTest extends TestCase
{
    use RefreshDatabase;

    private function setupFixture(int $stockQuantity = 10): array
    {
        $user = User::factory()->create();
        $bankAccount = $user->bankAccounts()->create([
            'bank_name' => 'BCA',
            'account_holder' => 'Owner',
            'account_number' => '123',
            'opening_balance' => 0,
        ]);
        $salesChannel = $user->salesChannels()->create(['name' => 'Langsung', 'fee_percentage' => 0]);
        $finishedGood = $user->finishedGoods()->create(['name' => 'Kaos', 'unit' => 'pcs', 'sell_price' => 80000]);
        $finishedGood->purchases()->create([
            'user_id' => $user->id,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
            'quantity' => $stockQuantity,
            'total_price' => $stockQuantity * 50000,
            'unit_cost' => 50000,
        ]);

        return [$user, $bankAccount, $salesChannel, $finishedGood];
    }

    public function test_store_computes_totals_and_creates_a_single_cashflow(): void
    {
        [$user, $bankAccount, $salesChannel, $finishedGood] = $this->setupFixture();

        $response = $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $salesChannel->id,
            'date' => now()->toDateString(),
            'fee_total' => 0,
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity' => 3, 'sell_unit_price' => 80000],
            ],
        ]);

        $response->assertRedirect(route('sales.index'));

        $sale = Sale::firstOrFail();
        $this->assertEqualsWithDelta(240000, (float) $sale->sell_total, 0.01);
        $this->assertEqualsWithDelta(150000, (float) $sale->hpp_total, 0.01);
        $this->assertEqualsWithDelta(90000, (float) $sale->margin_total, 0.01);

        $cashflow = Cashflow::where('sale_id', $sale->id)->firstOrFail();
        $this->assertSame('in', $cashflow->type);
        $this->assertSame('sale', $cashflow->source);
        $this->assertEqualsWithDelta(240000, (float) $cashflow->amount, 0.01);
    }

    public function test_store_rejects_oversell(): void
    {
        [$user, $bankAccount, $salesChannel, $finishedGood] = $this->setupFixture(stockQuantity: 2);

        $response = $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $salesChannel->id,
            'date' => now()->toDateString(),
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity' => 3, 'sell_unit_price' => 80000],
            ],
        ]);

        $response->assertSessionHasErrors('items');
        $this->assertSame(0, Sale::count());
    }

    public function test_update_recomputes_totals_and_keeps_a_single_cashflow(): void
    {
        [$user, $bankAccount, $salesChannel, $finishedGood] = $this->setupFixture(stockQuantity: 10);

        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $salesChannel->id,
            'date' => now()->toDateString(),
            'fee_total' => 0,
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity' => 3, 'sell_unit_price' => 80000],
            ],
        ]);

        $sale = Sale::firstOrFail();

        $response = $this->actingAs($user)->put(route('sales.update', $sale), [
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $salesChannel->id,
            'date' => now()->toDateString(),
            'fee_total' => 0,
            'items' => [
                ['finished_good_id' => $finishedGood->id, 'quantity' => 5, 'sell_unit_price' => 80000],
            ],
        ]);

        $response->assertRedirect(route('sales.show', $sale));

        $sale->refresh();
        $this->assertEqualsWithDelta(400000, (float) $sale->sell_total, 0.01);
        $this->assertCount(1, $sale->items);

        $this->assertSame(1, Cashflow::where('sale_id', $sale->id)->count());
        $cashflow = Cashflow::where('sale_id', $sale->id)->firstOrFail();
        $this->assertEqualsWithDelta(400000, (float) $cashflow->amount, 0.01);
    }
}
