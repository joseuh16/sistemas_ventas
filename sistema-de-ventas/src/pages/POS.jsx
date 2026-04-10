import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/api";
import { ShoppingCart, Trash2, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import ProductSearch from "../components/pos/ProductSearch";
import Cart from "../components/pos/Cart";
import PaymentDialog from "../components/pos/PaymentDialog";
import Receipt from "../components/pos/Receipt";

const TAX_RATE = 0.16;

export default function POS() {
  const queryClient = useQueryClient();

  const [cartItems, setCartItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [customerName, setCustomerName] = useState("");

  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState(null);

  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.get("/products");
      return res.data;
    }
  });

  const saleMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/sales", payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Venta completada con éxito");
    },
    onError: (error) => {
      // Si el backend falla, mostramos el error específico si existe
      const message = error.response?.data?.message || "Error al procesar la venta en el servidor";
      toast.error(message);
      console.error("Error en saleMutation:", error);
    }
  });

  const addToCart = (product) => {
    if (product.stock <= 0) {
      toast.error("Producto sin stock");
      return;
    }

    setCartItems(prev => {
      const existing = prev.findIndex(i => i.product_id === product.id);
      if (existing >= 0) {
        if (prev[existing].quantity >= product.stock) {
          toast.error("No hay más stock disponible");
          return prev;
        }
        const updated = [...prev];
        const newQuantity = updated[existing].quantity + 1;
        updated[existing] = {
          ...updated[existing],
          quantity: newQuantity,
          subtotal: newQuantity * updated[existing].unit_price
        };
        return updated;
      }

      const price = Number(product.price || 0);
      return [
        ...prev,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          unit_price: price,
          subtotal: price,
          stock: product.stock
        }
      ];
    });
  };

  const updateQty = (index, qty) => {
    if (qty <= 0) {
      setCartItems(prev => prev.filter((_, i) => i !== index));
      return;
    }
    setCartItems(prev => {
      if (qty > prev[index].stock) {
        toast.error("Excede el stock disponible");
        return prev;
      }
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        quantity: qty,
        subtotal: qty * updated[index].unit_price
      };
      return updated;
    });
  };

  const removeItem = (index) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  const subtotal = cartItems.reduce((sum, i) => sum + i.subtotal, 0);
  const discountAmount = subtotal * (Number(discount) / 100);
  const taxable = subtotal - discountAmount;
  const taxAmount = taxable * TAX_RATE;
  const total = taxable + taxAmount;

  // CORRECCIÓN: Manejo de errores para que el botón no se "muera"
  const handlePayment = async (paymentData) => {
    const payload = {
      customer_name: customerName || "Público General",
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount_amount: parseFloat(discountAmount.toFixed(2)),
      tax_amount: parseFloat(taxAmount.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      items: cartItems.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal
      })),
      payment_method: paymentData.payment_method,
      amount_paid: parseFloat(paymentData.amount_paid),
      change_amount: parseFloat(paymentData.change_amount)
    };

    try {
      // Usamos mutateAsync para esperar la respuesta o capturar el error
      const sale = await saleMutation.mutateAsync(payload);

      setLastSale({
        ...payload,
        id: sale.id,
        created_date: new Date()
      });

      // Limpiar todo solo si hubo éxito
      setCartItems([]);
      setDiscount(0);
      setCustomerName("");
      setShowPayment(false);
      setShowReceipt(true);
    } catch (error) {
      // Si falla, el diálogo NO se cierra para que el usuario pueda intentar de nuevo
      // El botón se reactivará solo porque isPending de saleMutation pasará a false
      console.error("Fallo en el flujo de pago:", error);
    }
  };

  return (
    <div className="h-[calc(100vh-52px)] lg:h-screen flex flex-col lg:flex-row">
      <div className="flex-1 flex flex-col p-4 border-r bg-white">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingCart className="w-5 h-5 text-emerald-600" />
          <h2 className="font-bold text-lg">Punto de Venta</h2>
        </div>

        <ProductSearch
          products={products}
          onAddToCart={addToCart}
        />
      </div>

      <div className="w-full lg:w-[400px] flex flex-col bg-gray-50 p-4">
        <div className="flex justify-between mb-3">
          <h3 className="font-semibold text-sm">Carrito ({cartItems.length})</h3>
          {cartItems.length > 0 && (
            <button
              onClick={() => setCartItems([])}
              className="text-red-500 text-sm flex gap-1 items-center"
            >
              <Trash2 className="w-3 h-3" />
              Vaciar
            </button>
          )}
        </div>

        <Input
          placeholder="Nombre del cliente (opcional)"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="mb-3"
        />

        <Cart
          items={cartItems}
          onUpdateQty={updateQty}
          onRemove={removeItem}
        />

        <div className="mt-4 space-y-2 border-t pt-4">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Percent className="w-3 h-3" />
              Descuento
            </div>
            <div className="flex items-center gap-1">
              <Input
                type="number"
                min="0"
                max="100"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-16 h-7 text-xs text-center"
              />
              %
              {discountAmount > 0 && (
                <span className="text-red-500 text-xs">
                  -${discountAmount.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-between text-sm">
            <span>IVA (16%)</span>
            <span>${taxAmount.toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        <Button
          onClick={() => setShowPayment(true)}
          disabled={cartItems.length === 0 || saleMutation.isPending}
          className="mt-4 h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
        >
          {saleMutation.isPending ? "Procesando..." : `Cobrar $${total.toFixed(2)}`}
        </Button>
      </div>

      <PaymentDialog
        open={showPayment}
        onClose={() => !saleMutation.isPending && setShowPayment(false)}
        total={total}
        onConfirm={handlePayment}
        isProcessing={saleMutation.isPending}
      />

      <Receipt
        open={showReceipt}
        onClose={() => setShowReceipt(false)}
        sale={lastSale}
      />
    </div>
  );
}