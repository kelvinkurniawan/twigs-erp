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
        $finishedGood = $user->finishedGoods()->create(['name' => 'Kaos', 'unit' => 'pcs']);

        return [$user, $bankAccount, $rawMaterial, $finishedGood];
    }

    public function test_pay_accumulates_total_paid_and_derives_cost_per_unit(): void
    {
        [$user, $bankAccount, $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'finished_good_id' => $finishedGood->id,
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
            'quantity_produced' => 10,
            'completed_at' => now()->toDateString(),
        ])->assertRedirect();

        $production->refresh();
        // (material_cost_total + totalPaid) / quantity_produced = (50000 + 50000) / 10
        $this->assertEqualsWithDelta(10000, $production->costPerUnit(), 0.01);
    }

    public function test_amount_owed_reflects_agreed_vendor_cost_minus_paid(): void
    {
        [$user, $bankAccount, $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'finished_good_id' => $finishedGood->id,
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
        [$user, , $rawMaterial, $finishedGood] = $this->setupFixture();

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'finished_good_id' => $finishedGood->id,
            'quantity_used' => 5,
            'material_unit_cost' => 10000,
            'material_cost_total' => 50000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);

        $this->assertSame(0.0, $production->amountOwed());
    }
}
