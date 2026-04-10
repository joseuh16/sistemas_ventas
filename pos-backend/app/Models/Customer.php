<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    use HasFactory;

    // ¡Esta es la línea mágica que permite guardar los datos!
    protected $fillable = [
        'name',
        'phone',
        'email',
        'address',
        'notes'
    ];
}