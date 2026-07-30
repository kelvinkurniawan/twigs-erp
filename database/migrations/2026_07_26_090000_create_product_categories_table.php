<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            // bobot relatif untuk membagi biaya produksi gabungan ke beberapa barang jadi
            $table->decimal('weight', 8, 4)->default(1);
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'name']);
        });

        Schema::table('finished_goods', function (Blueprint $table) {
            $table->foreignId('product_category_id')->nullable()->after('category')->constrained()->nullOnDelete();
        });

        // Backfill di PHP, bukan raw SQL: dev pakai MySQL tapi test pakai sqlite, dan
        // `UPDATE ... JOIN` tidak portabel. Satu kategori per (user_id, kategori lama);
        // barang tanpa kategori masuk "Umum". Semua bobot 1 supaya HPP data lama tidak bergeser.
        DB::table('finished_goods')->chunkById(200, function ($goods) {
            foreach ($goods as $good) {
                $name = trim((string) $good->category) ?: 'Umum';

                $categoryId = DB::table('product_categories')
                    ->where('user_id', $good->user_id)
                    ->where('name', $name)
                    ->value('id')
                    ?? DB::table('product_categories')->insertGetId([
                        'user_id' => $good->user_id,
                        'name' => $name,
                        'weight' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                DB::table('finished_goods')->where('id', $good->id)->update(['product_category_id' => $categoryId]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('finished_goods', function (Blueprint $table) {
            $table->dropConstrainedForeignId('product_category_id');
        });

        Schema::dropIfExists('product_categories');
    }
};
