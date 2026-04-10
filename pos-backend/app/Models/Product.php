<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $table = "products";

    protected $fillable = [
        "name",
        "barcode",
        "category_id",
        "price",
        "cost",
        "stock"
    ];

    public const UPDATED_AT = null;

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}