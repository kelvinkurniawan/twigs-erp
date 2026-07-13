<?php

namespace Tests\Feature;

use App\Models\Cashflow;
use App\Models\Sale;
use App\Models\SaleReturn;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaleReturnTest extends TestCase
{
    use RefreshDatabase;

    private function setupFixture(float $stockA = 10, float $stockB = 10): array
    {
        $user = User::factory()->create();
        $bankAccount = $user->bankAccounts()->create([
            'bank_name' => 'BCA', 'account_holder' => 'Owner', 'account_number' => '123', 'opening_balance' => 0,
        ]);
        $salesChannel = $user->salesChannels()->create(['name' => 'Langsung', 'fee_percentage' => 0]);

        $goodA = $user->finishedGoods()->create(['name' => 'Kaos S', 'unit' => 'pcs', 'sell_price' => 100000]);
        $goodA->purchases()->create([
            'user_id' => $user->id, 'bank_account_id' => $bankAccount->id, 'date' => now()->toDateString(),
            'quantity' => $stockA, 'total_price' => $stockA * 50000, 'unit_cost' => 50000,
        ]);

        $goodB = $user->finishedGoods()->create(['name' => 'Kaos M', 'unit' => 'pcs', 'sell_price' => 150000]);
        $goodB->purchases()->create([
            'user_id' => $user->id, 'bank_account_id' => $bankAccount->id, 'date' => now()->toDateString(),
            'quantity' => $stockB, 'total_price' => $stockB * 80000, 'unit_cost' => 80000,
        ]);

        return [$user, $bankAccount, $salesChannel, $goodA, $goodB];
    }

    private function createSale($user, $bankAccount, $salesChannel, $good, $quantity, $unitPrice): Sale
    {
        $this->actingAs($user)->post(route('sales.store'), [
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $salesChannel->id,
            'date' => now()->toDateString(),
            'fee_total' => 0,
            'items' => [
                ['finished_good_id' => $good->id, 'quantity' => $quantity, 'sell_unit_price' => $unitPrice],
            ],
        ]);

        return Sale::latest('id')->firstOrFail();
    }

    public function test_pure_return_restocks_and_refunds_cash(): void
    {
        [$user, $bankAccount, $salesChannel, $goodA] = $this->setupFixture(stockA: 10);
        $sale = $this->createSale($user, $bankAccount, $salesChannel, $goodA, 3, 100000);
        $saleItem = $sale->items->first();

        $this->assertEqualsWithDelta(7, $goodA->currentStock(), 0.01);

        $this->actingAs($user)->post(route('sales.returns.store', $sale), [
            'sale_item_id' => $saleItem->id,
            'returned_quantity' => 2,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
        ])->assertRedirect(route('sales.show', $sale));

        $this->assertEqualsWithDelta(9, $goodA->currentStock(), 0.01);

        $cashflow = Cashflow::where('source', 'sale_return')->firstOrFail();
        $this->assertSame('out', $cashflow->type);
        $this->assertEqualsWithDelta(200000, (float) $cashflow->amount, 0.01);

        $saleReturn = SaleReturn::firstOrFail();
        $this->assertEqualsWithDelta(-200000, (float) $saleReturn->price_difference, 0.01);
    }

    public function test_exchange_where_customer_pays_more_creates_cash_in(): void
    {
        [$user, $bankAccount, $salesChannel, $goodA, $goodB] = $this->setupFixture();
        $sale = $this->createSale($user, $bankAccount, $salesChannel, $goodA, 2, 100000);
        $saleItem = $sale->items->first();

        $this->actingAs($user)->post(route('sales.returns.store', $sale), [
            'sale_item_id' => $saleItem->id,
            'returned_quantity' => 1,
            'replacement_finished_good_id' => $goodB->id,
            'replacement_quantity' => 1,
            'replacement_sell_unit_price' => 150000,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
        ])->assertRedirect(route('sales.show', $sale));

        $this->assertEqualsWithDelta(9, $goodA->currentStock(), 0.01); // 10 - 2 + 1
        $this->assertEqualsWithDelta(9, $goodB->currentStock(), 0.01); // 10 - 1

        $cashflow = Cashflow::where('source', 'sale_return')->firstOrFail();
        $this->assertSame('in', $cashflow->type);
        $this->assertEqualsWithDelta(50000, (float) $cashflow->amount, 0.01);
    }

    public function test_exchange_where_business_refunds_the_difference(): void
    {
        [$user, $bankAccount, $salesChannel, $goodA, $goodB] = $this->setupFixture();
        $sale = $this->createSale($user, $bankAccount, $salesChannel, $goodA, 2, 100000);
        $saleItem = $sale->items->first();

        $this->actingAs($user)->post(route('sales.returns.store', $sale), [
            'sale_item_id' => $saleItem->id,
            'returned_quantity' => 2,
            'replacement_finished_good_id' => $goodB->id,
            'replacement_quantity' => 1,
            'replacement_sell_unit_price' => 80000,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
        ])->assertRedirect(route('sales.show', $sale));

        $cashflow = Cashflow::where('source', 'sale_return')->firstOrFail();
        $this->assertSame('out', $cashflow->type);
        $this->assertEqualsWithDelta(120000, (float) $cashflow->amount, 0.01);
    }

    public function test_exchange_with_equal_value_creates_no_cashflow(): void
    {
        [$user, $bankAccount, $salesChannel, $goodA, $goodB] = $this->setupFixture();
        $sale = $this->createSale($user, $bankAccount, $salesChannel, $goodA, 1, 100000);
        $saleItem = $sale->items->first();

        $this->actingAs($user)->post(route('sales.returns.store', $sale), [
            'sale_item_id' => $saleItem->id,
            'returned_quantity' => 1,
            'replacement_finished_good_id' => $goodB->id,
            'replacement_quantity' => 1,
            'replacement_sell_unit_price' => 100000,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
        ])->assertRedirect(route('sales.show', $sale));

        $this->assertSame(0, Cashflow::where('source', 'sale_return')->count());
        $this->assertSame(1, SaleReturn::count());
    }

    public function test_cannot_return_more_than_sold(): void
    {
        [$user, $bankAccount, $salesChannel, $goodA] = $this->setupFixture();
        $sale = $this->createSale($user, $bankAccount, $salesChannel, $goodA, 3, 100000);
        $saleItem = $sale->items->first();

        $this->actingAs($user)->post(route('sales.returns.store', $sale), [
            'sale_item_id' => $saleItem->id,
            'returned_quantity' => 4,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
        ])->assertSessionHasErrors('returned_quantity');

        $this->assertSame(0, SaleReturn::count());
        $this->assertEqualsWithDelta(7, $goodA->currentStock(), 0.01);
    }

    public function test_cannot_exchange_for_more_than_available_replacement_stock(): void
    {
        [$user, $bankAccount, $salesChannel, $goodA, $goodB] = $this->setupFixture(stockA: 10, stockB: 2);
        $sale = $this->createSale($user, $bankAccount, $salesChannel, $goodA, 1, 100000);
        $saleItem = $sale->items->first();

        $this->actingAs($user)->post(route('sales.returns.store', $sale), [
            'sale_item_id' => $saleItem->id,
            'returned_quantity' => 1,
            'replacement_finished_good_id' => $goodB->id,
            'replacement_quantity' => 5,
            'replacement_sell_unit_price' => 150000,
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
        ])->assertSessionHasErrors('replacement_quantity');

        $this->assertSame(0, SaleReturn::count());
        $this->assertEqualsWithDelta(2, $goodB->currentStock(), 0.01);
    }
}
