import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from "../api/api";
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

// 🌟 CORRECCIÓN 1: Usamos 'cost' y 'price' para que coincida con Laravel
const defaultProduct = {
  name: '',
  category_id: '',
  cost: '',
  price: '',
  barcode: '',
  stock: 0
};

export default function Products() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultProduct);

  // PRODUCTOS
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get("/products");
      return res.data;
    }
  });

  // CATEGORIAS
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    }
  });

  // CREAR PRODUCTO
  const createMutation = useMutation({
    mutationFn: async (newProduct) => await api.post("/products", newProduct),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      closeForm();
      toast.success("Producto creado");
    },
    onError: (error) => {
      toast.error("Error al crear el producto");
      console.error(error);
    }
  });

  // ACTUALIZAR PRODUCTO
  const updateMutation = useMutation({
    mutationFn: async (payload) => await api.put(`/products/${payload.id}`, payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      closeForm();
      toast.success("Producto actualizado");
    },
    onError: (error) => {
      toast.error("Error al actualizar el producto");
      console.error(error);
    }
  });

  // ELIMINAR PRODUCTO
  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success("Producto eliminado");
    }
  });

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(defaultProduct);
  };

  const openEdit = (p) => {
    setEditing(p);
    // 🌟 CORRECCIÓN 2: Cargamos 'cost' y 'price' desde el producto existente
    setForm({
      name: p.name || '',
      category_id: p.category_id || '',
      cost: p.cost || '',
      price: p.price || '',
      barcode: p.barcode || '',
      stock: p.stock || 0
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 🌟 CORRECCIÓN 3: Formateamos 'cost' y 'price' para enviar a Laravel
    const data = {
      ...form,
      cost: parseFloat(form.cost) || 0,
      price: parseFloat(form.price) || 0,
      stock: parseInt(form.stock) || 0
    };

    if (editing)
      updateMutation.mutate({ id: editing.id, data });
    else
      createMutation.mutate(data);
  };

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.barcode?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-sm text-gray-500">{products.length} productos registrados</p>
        </div>

        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => {
            setEditing(null);
            setForm(defaultProduct);
            setShowForm(true);
          }}
        >
          <Plus className="w-4 h-4 mr-2"/>
          Nuevo Producto
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400"/>
        <Input
          className="pl-10"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Producto</th>
              <th className="px-4 py-3 text-left">Categoría</th>
              <th className="px-4 py-3 text-left">Código</th>
              <th className="px-4 py-3 text-right">Compra</th>
              <th className="px-4 py-3 text-right">Venta</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const category = categories.find(c => c.id === p.category_id);
              return (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3">
                    {category ? category.name : '-'}
                  </td>
                  <td className="px-4 py-3">{p.barcode}</td>
                  {/* 🌟 CORRECCIÓN 4: Mostramos p.cost y p.price */}
                  <td className="px-4 py-3 text-right">${p.cost}</td>
                  <td className="px-4 py-3 text-right">${p.price}</td>
                  <td className="px-4 py-3 text-right">{p.stock}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil className="w-4 h-4 inline"/>
                    </button>
                    <button
                      onClick={() => {
                        if(confirm('¿Eliminar producto?'))
                          deleteMutation.mutate(p.id);
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4 inline"/>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog open={showForm} onOpenChange={closeForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nombre *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Categoría</Label>
                <select
                  className="w-full border rounded-md p-2"
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({ ...form, category_id: e.target.value })
                  }
                >
                  <option value="">Seleccionar categoría</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Código de Barras</Label>
                <Input
                  value={form.barcode}
                  onChange={(e) =>
                    setForm({ ...form, barcode: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Precio Compra</Label>
                {/* 🌟 CORRECCIÓN 5: Input enlazado a form.cost */}
                <Input
                  type="number"
                  step="0.01"
                  value={form.cost}
                  onChange={(e) =>
                    setForm({ ...form, cost: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Precio Venta *</Label>
                {/* 🌟 CORRECCIÓN 6: Input enlazado a form.price */}
                <Input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label>Stock Inicial</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) =>
                    setForm({ ...form, stock: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {editing ? 'Guardar' : 'Crear'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}