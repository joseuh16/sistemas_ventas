<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up() {
        Schema::create('sale_items', function (Blueprint $table) {
            $table->id();
            // Cambiamos foreignId por unsignedBigInteger para que NO valide la existencia de 'sales' todavía
            $table->unsignedBigInteger('sale_id'); 
            $table->unsignedBigInteger('product_id');
            $table->decimal('price', 10, 2)->default(0);
            $table->integer('quantity')->default(1);
            $table->decimal('subtotal', 10, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down() {
        Schema::dropIfExists('sale_items');
    }
};