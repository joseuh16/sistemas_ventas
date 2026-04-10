<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;

class ProductController extends Controller
{
    public function index()
    {
        // Trae los productos junto con los datos de su categoría
        return Product::with('category')->get();
    }

    public function store(Request $request)
    {
        // Crea el producto con los datos recibidos
        $product = Product::create($request->all());
        
        // Devuelve el producto recién creado (puedes agregarle la categoría si lo necesitas)
        return response()->json($product->load('category'), 201);
    }

    public function show($id)
    {
        // Muestra un solo producto y su categoría
        return Product::with('category')->findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        // 1. Busca el producto en la BD
        $product = Product::findOrFail($id);

        // 2. Actualiza solo con los datos que le mandamos desde React
        $product->update($request->all());

        // 3. Devuelve el producto actualizado con su categoría para que React refresque bien
        return response()->json($product->load('category'));
    }

    public function destroy($id)
    {
        Product::destroy($id);

        return response()->json([
            "message" => "Producto eliminado"
        ]);
    }
}