<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LowStockTest extends TestCase
{
    use RefreshDatabase;

    public function test_raw_material_is_low_stock_only_when_min_stock_is_set_and_reached(): void
    {
        $user = User::factory()->create();
        $bankAccount = $user->bankAccounts()->create([
            'bank_name' => 'BCA', 'account_holder' => 'Owner', 'account_number' => '123', 'opening_balance' => 0,
        ]);

        $material = $user->rawMaterials()->create(['name' => 'Kain', 'unit' => 'kg', 'min_stock' => 5]);
        $material->purchases()->create([
            'user_id' => $user->id, 'bank_account_id' => $bankAccount->id, 'date' => now(),
            'quantity' => 5, 'unit_price' => 10000, 'total_price' => 50000,
        ]);

        $this->assertTrue($material->isLowStock());

        $materialNoMin = $user->rawMaterials()->create(['name' => 'Benang', 'unit' => 'roll']);
        $this->assertFalse($materialNoMin->isLowStock());
    }

    public function test_low_stock_is_shared_globally_and_combines_finished_goods_and_raw_materials(): void
    {
        $user = User::factory()->create();
        $bankAccount = $user->bankAccounts()->create([
            'bank_name' => 'BCA', 'account_holder' => 'Owner', 'account_number' => '123', 'opening_balance' => 0,
        ]);

        $material = $user->rawMaterials()->create(['name' => 'Kain', 'unit' => 'kg', 'min_stock' => 10]);
        $material->purchases()->create([
            'user_id' => $user->id, 'bank_account_id' => $bankAccount->id, 'date' => now(),
            'quantity' => 5, 'unit_price' => 10000, 'total_price' => 50000,
        ]);

        $good = $user->finishedGoods()->create(['name' => 'Kaos', 'unit' => 'pcs', 'min_stock' => 10]);

        // hit a page unrelated to the dashboard to prove `lowStock` is shared globally, not page-specific
        $response = $this->actingAs($user)->get(route('profile.edit'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('lowStock.count', 2)
            ->etc()
        );
    }
}
