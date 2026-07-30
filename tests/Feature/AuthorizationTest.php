<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_cannot_destroy_another_users_bank_account(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $bankAccount = $owner->bankAccounts()->create([
            'bank_name' => 'BCA',
            'account_holder' => 'Owner',
            'account_number' => '123',
            'opening_balance' => 0,
        ]);

        $this->actingAs($intruder)
            ->delete(route('bank-accounts.destroy', $bankAccount))
            ->assertNotFound();

        $this->assertNotNull($bankAccount->fresh());
    }

    public function test_user_cannot_update_or_destroy_another_users_finished_good(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $finishedGood = $owner->finishedGoods()->create(['name' => 'Kaos', 'unit' => 'pcs']);

        $this->actingAs($intruder)
            ->patch(route('finished-goods.update', $finishedGood), ['name' => 'Hacked', 'unit' => 'pcs'])
            ->assertNotFound();

        $this->actingAs($intruder)
            ->delete(route('finished-goods.destroy', $finishedGood))
            ->assertNotFound();

        $this->assertSame('Kaos', $finishedGood->fresh()->name);
    }

    public function test_user_cannot_update_or_destroy_another_users_production(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $rawMaterial = $owner->rawMaterials()->create(['name' => 'Kain', 'unit' => 'kg']);
        $finishedGood = $owner->finishedGoods()->create(['name' => 'Kaos', 'unit' => 'pcs']);
        $production = $owner->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'finished_good_id' => $finishedGood->id,
            'quantity_used' => 1,
            'material_unit_cost' => 0,
            'material_cost_total' => 0,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->actingAs($intruder)
            ->patch(route('productions.update', $production), [
                'quantity_produced' => 999,
                'completed_at' => now()->toDateString(),
            ])
            ->assertNotFound();

        $this->actingAs($intruder)
            ->delete(route('productions.destroy', $production))
            ->assertNotFound();

        $this->assertNotNull($production->fresh());
    }

    public function test_user_cannot_view_update_or_destroy_another_users_sale(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $bankAccount = $owner->bankAccounts()->create([
            'bank_name' => 'BCA',
            'account_holder' => 'Owner',
            'account_number' => '123',
            'opening_balance' => 0,
        ]);
        $salesChannel = $owner->salesChannels()->create(['name' => 'Langsung', 'fee_percentage' => 0]);
        $sale = $owner->sales()->create([
            'bank_account_id' => $bankAccount->id,
            'sales_channel_id' => $salesChannel->id,
            'date' => now()->toDateString(),
            'sell_total' => 100000,
            'hpp_total' => 50000,
            'fee_total' => 0,
            'margin_total' => 50000,
        ]);

        $this->actingAs($intruder)->get(route('sales.edit', $sale))->assertNotFound();
        $this->actingAs($intruder)->put(route('sales.update', $sale), [])->assertNotFound();
        $this->actingAs($intruder)->delete(route('sales.destroy', $sale))->assertNotFound();

        $this->assertNotNull($sale->fresh());
    }

    public function test_user_cannot_update_or_destroy_another_users_product_category(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $category = $owner->productCategories()->create(['name' => 'Celana', 'weight' => 0.7]);

        $this->actingAs($intruder)
            ->patch(route('product-categories.update', $category), ['name' => 'Hacked', 'weight' => 9])
            ->assertNotFound();

        $this->actingAs($intruder)
            ->delete(route('product-categories.destroy', $category))
            ->assertNotFound();

        $this->assertSame('Celana', $category->fresh()->name);
    }
}
