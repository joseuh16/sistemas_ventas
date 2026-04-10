<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sale extends Model {
    use HasFactory;

    protected $fillable = [
        'customer_id',
        'user_id',
        'total',
        'payment_method'
    ];

    // Relación con los items de la venta
    public function items() {
        return $this->hasMany(SaleItem::class); // Si creas el modelo SaleItem
    }
}