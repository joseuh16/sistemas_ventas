<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\Product;
use App\Models\User;
use App\Models\Customer;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller {
    public function index() {
        return Sale::with('items')->get();
    }

    public function store(Request $request) {
        DB::beginTransaction();
        try {
            // Buscamos el primer usuario y cliente disponible para evitar errores de FK
            $defaultUser = User::first();
            $defaultCustomer = Customer::first();

            // 1. Crear la Venta
            $sale = Sale::create([
                'customer_id'    => $defaultCustomer ? $defaultCustomer->id : null,
                'user_id'        => $defaultUser ? $defaultUser->id : null,
                'total'          => $request->total,
                'payment_method' => $request->payment_method ?? 'efectivo'
            ]);

            // 2. Registrar productos y descontar stock
            foreach ($request->items as $item) {
                // Insertar en detalle
                DB::table('sale_items')->insert([
                    'sale_id'    => $sale->id,
                    'product_id' => $item['product_id'],
                    'quantity'   => $item['quantity'],
                    'price'      => $item['unit_price'],
                    'subtotal'   => $item['subtotal'],
                    'created_at' => now(),
                    'updated_at' => now()
                ]);

                // Descontar Stock
                $product = Product::find($item['product_id']);
                if ($product) {
                    $product->decrement('stock', $item['quantity']);
                }
            }

            DB::commit();
            return response()->json($sale, 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Error al guardar la venta',
                'error'   => $e->getMessage()
            ], 500);
        }
    }
}