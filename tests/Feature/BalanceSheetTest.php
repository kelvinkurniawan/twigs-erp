<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BalanceSheetTest extends TestCase
{
    use RefreshDatabase;

    public function test_loan_capital_is_a_liability_and_excluded_from_equity(): void
    {
        $user = User::factory()->create();
        $bankAccount = $user->bankAccounts()->create([
            'bank_name' => 'BCA',
            'account_holder' => 'Owner',
            'account_number' => '123',
            'opening_balance' => 0,
        ]);

        $user->businessCapitals()->create([
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
            'source' => 'Own Capital',
            'amount' => 1000000,
        ]);
        $user->businessCapitals()->create([
            'bank_account_id' => $bankAccount->id,
            'date' => now()->toDateString(),
            'source' => 'Loan',
            'amount' => 500000,
        ]);

        $response = $this->actingAs($user)->get(route('balance-sheet.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('totalCapital', fn ($value) => abs($value - 1000000) < 0.01)
            ->where('totalLiabilities', fn ($value) => abs($value - 500000) < 0.01)
            ->etc()
        );
    }

    /**
     * Laporan ini memakai dasar kas: biaya jasa produksi baru diakui sebesar uang yang benar-benar
     * dibayar. Karena itu sisa utang ke vendor sengaja TIDAK muncul sebagai kewajiban — kalau
     * dimunculkan, laporannya jadi setengah akrual dan Laba Ditahan tidak lagi sama dengan Laba
     * Bersih (lihat ReconciliationTest). Sisa utangnya tetap terlihat di halaman detail produksi
     * lewat Production::amountOwed().
     */
    public function test_production_payable_is_not_a_liability_on_cash_basis(): void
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

        $production = $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'finished_good_id' => $finishedGood->id,
            'quantity_used' => 1,
            'material_unit_cost' => 0,
            'material_cost_total' => 0,
            'agreed_vendor_cost' => 200000,
            'status' => 'in_progress',
            'date' => now()->toDateString(),
        ]);
        $production->payments()->create([
            'bank_account_id' => $bankAccount->id,
            'amount' => 80000,
            'paid_at' => now()->toDateString(),
        ]);

        $response = $this->actingAs($user)->get(route('balance-sheet.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('totalLiabilities', fn ($value) => abs($value) < 0.01)
            ->etc()
        );

        // tapi informasinya tidak hilang — masih bisa dilihat per produksi
        $this->assertEqualsWithDelta(120000, $production->fresh()->amountOwed(), 0.01);
    }

    public function test_cancelled_production_is_not_a_liability(): void
    {
        $user = User::factory()->create();
        $rawMaterial = $user->rawMaterials()->create(['name' => 'Kain', 'unit' => 'kg']);
        $finishedGood = $user->finishedGoods()->create(['name' => 'Kaos', 'unit' => 'pcs']);

        $user->productions()->create([
            'raw_material_id' => $rawMaterial->id,
            'finished_good_id' => $finishedGood->id,
            'quantity_used' => 1,
            'material_unit_cost' => 0,
            'material_cost_total' => 0,
            'agreed_vendor_cost' => 200000,
            'status' => 'cancelled',
            'date' => now()->toDateString(),
        ]);

        $response = $this->actingAs($user)->get(route('balance-sheet.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('totalLiabilities', fn ($value) => abs($value - 0) < 0.01)
            ->etc()
        );
    }
}
