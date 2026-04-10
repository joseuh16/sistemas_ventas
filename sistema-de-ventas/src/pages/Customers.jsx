import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/api';
import { Plus, Search, Pencil, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const defaultCustomer = {
  name: '',
  phone: '',
  email: '',
  address: '',
  notes: ''
};

export default function Customers() {

  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultCustomer);
  const [showHistory, setShowHistory] = useState(null);

  /* =========================
     OBTENER CLIENTES
  ========================= */

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const res = await api.get('/customers');
      return res.data.data || res.data;
    }
  });

  /* =========================
     OBTENER VENTAS
  ========================= */

  const { data: sales = [] } = useQuery({
    queryKey: ['sales'],
    queryFn: async () => {
      const res = await api.get('/sales');
      return res.data.data || res.data;
    }
  });

  /* =========================
     CREAR CLIENTE
  ========================= */

  const createMutation = useMutation({
    mutationFn: async (newCustomer) => await api.post('/customers', newCustomer),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      closeForm();
      toast.success('Cliente registrado');
    }
  });

  /* =========================
     ACTUALIZAR CLIENTE
  ========================= */

  const updateMutation = useMutation({
    mutationFn: async (payload) =>
      await api.put(`/customers/${payload.id}`, payload.data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      closeForm();
      toast.success('Cliente actualizado');
    }
  });

  /* =========================
     ELIMINAR CLIENTE
  ========================= */

  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/customers/${id}`),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success('Cliente eliminado');
    }
  });

  /* =========================
     CERRAR FORMULARIO
  ========================= */

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(defaultCustomer);
  };

  /* =========================
     GUARDAR CLIENTE
  ========================= */

  const handleSubmit = (e) => {

    e.preventDefault();

    if (editing) {
      updateMutation.mutate({
        id: editing.id,
        data: form
      });
    }
    else {
      createMutation.mutate(form);
    }

  };

  /* =========================
     FILTRAR CLIENTES
  ========================= */

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  /* =========================
     HISTORIAL DE COMPRAS
  ========================= */

  const customerSales = showHistory
    ? sales.filter(s => s.customer_id === showHistory.id)
    : [];

  /* =========================
     UI
  ========================= */

  return (
    <div className="p-4 lg:p-8 space-y-6">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Clientes
          </h1>

          <p className="text-sm text-gray-500">
            {customers.length} clientes registrados
          </p>
        </div>

        <Button
          onClick={() => {
            setForm(defaultCustomer);
            setEditing(null);
            setShowForm(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Cliente
        </Button>

      </div>

      {/* BUSCADOR */}

      <div className="relative max-w-md">

        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

        <Input
          placeholder="Buscar por nombre o teléfono..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {/* LISTA DE CLIENTES */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

        {filtered.map(c => (

          <div
            key={c.id}
            className="bg-white rounded-xl border p-5 hover:shadow-lg transition-all"
          >

            <div className="flex items-start justify-between mb-3">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">

                  {c.name
                    ? c.name.charAt(0).toUpperCase()
                    : "?"}

                </div>

                <div>

                  <p className="font-semibold text-gray-800">
                    {c.name}
                  </p>

                  <p className="text-xs text-gray-400">
                    {c.phone || 'Sin teléfono'}
                  </p>

                </div>

              </div>

              <div className="flex gap-1">

                <button
                  onClick={() => {
                    setEditing(c);
                    setForm(c);
                    setShowForm(true);
                  }}
                  className="p-1.5 rounded-md hover:bg-gray-100"
                >
                  <Pencil className="w-3.5 h-3.5 text-gray-400" />
                </button>

                <button
                  onClick={() => {
                    if (confirm('¿Eliminar cliente?')) {
                      deleteMutation.mutate(c.id);
                    }
                  }}
                  className="p-1.5 rounded-md hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>

              </div>

            </div>

            {c.email && (
              <p className="text-xs text-gray-400 mb-1">
                {c.email}
              </p>
            )}

            {c.address && (
              <p className="text-xs text-gray-400 mb-3">
                {c.address}
              </p>
            )}

            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => setShowHistory(c)}
            >
              <ShoppingBag className="w-3 h-3 mr-1" />
              Ver Compras
            </Button>

          </div>

        ))}

      </div>

      {/* FORMULARIO */}

      <Dialog open={showForm} onOpenChange={closeForm}>

        <DialogContent>

          <DialogHeader>
            <DialogTitle>
              {editing ? 'Editar Cliente' : 'Nuevo Cliente'}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            <div>
              <Label>Nombre *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value
                  })
                }
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <Label>Teléfono</Label>
                <Input
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value
                    })
                  }
                />
              </div>

              <div>
                <Label>Correo</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value
                    })
                  }
                />
              </div>

            </div>

            <div>
              <Label>Dirección</Label>
              <Input
                value={form.address}
                onChange={(e) =>
                  setForm({
                    ...form,
                    address: e.target.value
                  })
                }
              />
            </div>

            <div className="flex justify-end gap-2">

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
                {editing ? 'Guardar' : 'Registrar'}
              </Button>

            </div>

          </form>

        </DialogContent>

      </Dialog>

      {/* HISTORIAL DE COMPRAS */}

      <Dialog
        open={!!showHistory}
        onOpenChange={() => setShowHistory(null)}
      >

        <DialogContent className="sm:max-w-lg">

          <DialogHeader>
            <DialogTitle>
              Compras de {showHistory?.name}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 max-h-96 overflow-y-auto">

            {customerSales.length === 0 ? (

              <p className="text-center text-gray-400 py-8 text-sm">
                Sin compras registradas
              </p>

            ) : (

              customerSales.map(s => (

                <div
                  key={s.id}
                  className="flex justify-between items-center p-3 rounded-lg bg-gray-50"
                >

                  <div>

                    <p className="text-sm font-medium">
                      Venta #{s.id}
                    </p>

                    <p className="text-xs text-gray-400">

                      {s.created_at
                        ? format(
                          new Date(s.created_at),
                          'dd/MM/yyyy HH:mm',
                          { locale: es }
                        )
                        : ''}

                    </p>

                  </div>

                  <p className="font-bold">
                    ${Number(s.total || 0).toFixed(2)}
                  </p>

                </div>

              ))

            )}

          </div>

        </DialogContent>

      </Dialog>

    </div>
  );
}