import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/api";

import {
  Search,
  ArrowDownCircle,
  ArrowUpCircle
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";

import { toast } from "sonner";

export default function Inventory() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [showMovement, setShowMovement] = useState(false);
  const [movementType, setMovementType] = useState("entrada");

  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const [movements, setMovements] = useState([]);

  // 🔹 Obtener productos
  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await api.get("/products");
      return res.data;
    }
  });

  // 🔹 Actualizar stock (Llamada a Laravel)
  const updateStock = useMutation({
    mutationFn: async (payload) => {
      return await api.put(`/products/${payload.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    }
  });

  // 🔹 Registrar movimiento
  const handleMovement = async () => {
    // Buscar producto comparando como string para que el Select funcione
    const product = products.find(p => p.id.toString() === selectedProduct);

    if (!product) {
      toast.error("Selecciona un producto");
      return;
    }

    const qty = parseInt(quantity);

    if (!qty || qty <= 0) {
      toast.error("Cantidad inválida");
      return;
    }

    const previousStock = Number(product.stock || 0);
    let newStock = previousStock;

    if (movementType === "entrada") {
      newStock = previousStock + qty;
    } else {
      newStock = Math.max(0, previousStock - qty);
    }

    // 🌟 CORRECCIÓN CRÍTICA: Crear un payload limpio solo con las columnas de la BD
    const payload = {
      id: product.id,
      name: product.name,
      barcode: product.barcode,
      category_id: product.category_id,
      price: product.price,
      cost: product.cost,
      stock: newStock
    };

    try {
      // Mandamos a guardar a la base de datos
      await updateStock.mutateAsync(payload);

      // Si todo sale bien en Laravel, registramos en el historial local
      const movement = {
        id: Date.now(),
        product_name: product.name,
        type: movementType,
        quantity: qty,
        previous_stock: previousStock,
        new_stock: newStock,
        reason: reason,
        date: new Date()
      };

      setMovements([movement, ...movements]);

      setShowMovement(false);
      setSelectedProduct("");
      setQuantity("");
      setReason("");

      toast.success("Movimiento registrado con éxito");
    } catch (error) {
      toast.error("Error al actualizar la base de datos");
      console.error("Error detallado:", error);
    }
  };

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const typeColors = {
    entrada: "bg-emerald-100 text-emerald-700",
    salida: "bg-red-100 text-red-700"
  };

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventario</h1>
          <p className="text-gray-500 text-sm">Control de existencias</p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => {
              setMovementType("entrada");
              setShowMovement(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <ArrowDownCircle className="w-4 h-4 mr-2"/>
            Entrada
          </Button>

          <Button
            onClick={() => {
              setMovementType("salida");
              setShowMovement(true);
            }}
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            <ArrowUpCircle className="w-4 h-4 mr-2"/>
            Salida
          </Button>
        </div>
      </div>

      <Tabs defaultValue="stock">
        <TabsList>
          <TabsTrigger value="stock">Stock Actual</TabsTrigger>
          <TabsTrigger value="history">Historial (Sesión actual)</TabsTrigger>
        </TabsList>

        {/* STOCK */}
        <TabsContent value="stock" className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400"/>
            <Input
              placeholder="Buscar producto..."
              className="pl-10"
              value={search}
              onChange={(e)=>setSearch(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b text-left text-xs uppercase text-gray-500">
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-right">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 text-right font-bold">
                      {p.stock || 0}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Badge
                        className={
                          p.stock <= 0
                          ? "bg-red-100 text-red-700"
                          : p.stock <= 5
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                        }
                      >
                        {p.stock <= 0
                          ? "Sin stock"
                          : p.stock <= 5
                          ? "Bajo"
                          : "Normal"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* HISTORIAL */}
        <TabsContent value="history">
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Producto</th>
                  <th className="px-4 py-3 text-left">Tipo</th>
                  <th className="px-4 py-3 text-right">Cantidad</th>
                  <th className="px-4 py-3 text-right">Anterior</th>
                  <th className="px-4 py-3 text-right">Nuevo</th>
                  <th className="px-4 py-3 text-left">Razón</th>
                </tr>
              </thead>
              <tbody>
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                      No hay movimientos registrados en esta sesión.
                    </td>
                  </tr>
                ) : (
                  movements.map(m => (
                    <tr key={m.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {m.date.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {m.product_name}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={typeColors[m.type]}>
                          {m.type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right font-bold">
                        {m.quantity}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400">
                        {m.previous_stock}
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-600 font-medium">
                        {m.new_stock}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {m.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* DIALOGO MOVIMIENTO */}
      <Dialog open={showMovement} onOpenChange={()=>setShowMovement(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {movementType === "entrada"
                ? "Entrada de mercancía"
                : "Salida de mercancía"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Producto</Label>
              <Select
                value={selectedProduct}
                onValueChange={setSelectedProduct}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar producto"/>
                </SelectTrigger>
                <SelectContent>
                  {products.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name} (Stock: {p.stock || 0})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Cantidad</Label>
              <Input
                type="number"
                min="1"
                value={quantity}
                onChange={(e)=>setQuantity(e.target.value)}
              />
            </div>

            <div>
              <Label>Razón (Opcional)</Label>
              <Textarea
                value={reason}
                onChange={(e)=>setReason(e.target.value)}
                placeholder="Motivo del movimiento..."
              />
            </div>

            <Button
              onClick={handleMovement}
              disabled={updateStock.isPending}
              className={
                movementType === "entrada"
                ? "w-full bg-emerald-600 hover:bg-emerald-700"
                : "w-full bg-red-600 hover:bg-red-700 text-white"
              }
            >
              {updateStock.isPending ? "Registrando..." : `Registrar ${movementType}`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}