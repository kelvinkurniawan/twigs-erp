<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StoreProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_store_name_and_receipt_note_are_saved(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('profile.store.update'), [
                'store_name' => 'Toko Kelvin',
                'receipt_note' => 'Barang yang sudah dibeli tidak dapat dikembalikan.',
            ])
            ->assertRedirect(route('profile.edit'));

        $user->refresh();
        $this->assertSame('Toko Kelvin', $user->store_name);
        $this->assertSame('Barang yang sudah dibeli tidak dapat dikembalikan.', $user->receipt_note);
        $this->assertSame('Toko Kelvin', $user->storeName());
    }

    public function test_store_name_falls_back_to_account_name_when_blank(): void
    {
        $user = User::factory()->create(['name' => 'Kelvin']);

        $this->assertSame('Kelvin', $user->storeName());
    }

    public function test_uploading_a_new_logo_deletes_the_old_one(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $this->actingAs($user)->post(route('profile.store.update'), [
            'logo' => UploadedFile::fake()->image('logo-1.jpg'),
        ]);
        $firstPath = $user->refresh()->store_logo_path;
        Storage::disk('public')->assertExists($firstPath);

        $this->actingAs($user)->post(route('profile.store.update'), [
            'logo' => UploadedFile::fake()->image('logo-2.jpg'),
        ]);
        $secondPath = $user->refresh()->store_logo_path;

        $this->assertNotSame($firstPath, $secondPath);
        Storage::disk('public')->assertMissing($firstPath);
        Storage::disk('public')->assertExists($secondPath);
    }
}
