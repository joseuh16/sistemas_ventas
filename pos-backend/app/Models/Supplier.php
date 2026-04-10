<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Supplier extends Model
{
    use HasFactory;

    // Aquí le damos permiso para guardar estos datos
    protected $fillable = [
        'name',
        'contact',
        'phone',
        'email',
        'address'
    ];
}