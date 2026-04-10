<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    // Aquí autorizamos a Laravel a guardar ambos campos en la base de datos
    protected $fillable = [
        'name',
        'description'
    ];
}