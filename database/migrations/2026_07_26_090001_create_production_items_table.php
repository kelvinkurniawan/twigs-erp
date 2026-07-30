<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('production_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('production_id')->constrained()->cascadeOnDelete();
            $table->foreignId('finished_good_id')->constrained()->cascadeOnDelete();
            // null selama produksi masih diproses — barisnya baru rencana, belum jadi stok
            $table->decimal('quantity_produced', 15, 2)->nullable();
            // snapshot bobot kategori saat produksi diselesaikan, supaya mengubah bobot master
            // tidak menggeser HPP produksi yang sudah lewat
            $table->decimal('weight', 8, 4)->default(1);
            // ongkos jasa yang disepakati untuk baris ini — dipakai sebagai dasar membagi
            // total pembayaran nyata, bukan langsung jadi biaya
            $table->decimal('vendor_cost', 15, 2)->default(0);
            $table->timestamps();
            $table->index(['finished_good_id', 'production_id']);
        });

        // Backfill satu baris per produksi lama. Karena cuma satu baris, porsinya 100% —
        // HPP dan stok data lama identik dengan sebelum migration ini.
        DB::table('productions')->chunkById(200, function ($productions) {
            DB::table('production_items')->insert($productions->map(fn ($p) => [
                'production_id' => $p->id,
                'finished_good_id' => $p->finished_good_id,
                'quantity_produced' => $p->quantity_produced,
                'weight' => 1,
                'vendor_cost' => $p->agreed_vendor_cost ?? 0,
                'created_at' => $p->created_at,
                'updated_at' => $p->updated_at,
            ])->all());
        });

        Schema::table('productions', function (Blueprint $table) {
            // ponytail: finished_good_id & quantity_produced jadi kolom legacy — tidak dibaca lagi,
            // hasil produksi pindah ke production_items. Hapus setelah rilis stabil.
            $table->unsignedBigInteger('finished_good_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('productions', function (Blueprint $table) {
            $table->unsignedBigInteger('finished_good_id')->nullable(false)->change();
        });

        Schema::dropIfExists('production_items');
    }
};
