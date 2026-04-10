<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->timestamps(); // Nota: Aquí faltan columnas como name, contact, etc. según tu modelo.
        });
    }

    public function down()
    {
        Schema::dropIfExists('suppliers');
    }
};