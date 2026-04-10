import React, { useState, useEffect } from 'react';
import api from '@/api/api'; 
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Tag, Truck, Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// IMPORTANTE: Se agregó DialogDescription aquí abajo
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [showCatForm, setShowCatForm] = useState(false);
  const [showSupForm, setShowSupForm] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCat, setEditingCat] = useState(null);
  const [supForm, setSupForm] = useState({ name: '', contact_name: '', phone: '', email: '', address: '' });
  const [editingSup, setEditingSup] = useState(null);

  // --- PRUEBA DE CONEXIÓN ---
  useEffect(() => {
    api.get('/test')
      .then(res => console.log("Prueba conexión:", res.data))
      .catch(err => console.error("Fallo conexión:", err));
  }, []);

  // Fetching con Axios
  const { data: categories = [] } = useQuery({ 
    queryKey: ['categories'], 
    queryFn: async () => {
        try {
            const response = await api.get('/categories');
            return Array.isArray(response.data) ? response.data : (response.data.data || []);
        } catch (error) {
            console.error("Error cargando categorías:", error);
            return []; 
        }
    } 
  });

  const { data: suppliers = [] } = useQuery({ 
    queryKey: ['suppliers'], 
    queryFn: async () => {
        try {
            const response = await api.get('/suppliers');
            return Array.isArray(response.data) ? response.data : (response.data.data || []);
        } catch (error) {
             console.error("Error cargando proveedores:", error);
             return [];
        }
    } 
  });

  // --- Actions Categories ---
  const handleSaveCat = async (e) => {
    e.preventDefault();
    try {
        if (editingCat) {
            await api.put(`/categories/${editingCat.id}`, { name: catName, description: catDesc });
        } else {
            await api.post('/categories', { name: catName, description: catDesc });
        }
        queryClient.invalidateQueries({ queryKey: ['categories'] });
        setShowCatForm(false); 
        setCatName(''); 
        setCatDesc(''); 
        setEditingCat(null);
        toast.success(editingCat ? 'Categoría actualizada' : 'Categoría creada');
    } catch (error) {
        toast.error("Hubo un error al guardar la categoría.");
    }
  };

  const deleteCat = async (id) => {
    if (!confirm('¿Eliminar categoría?')) return;
    try {
        await api.delete(`/categories/${id}`);
        queryClient.invalidateQueries({ queryKey: ['categories'] });
        toast.success('Categoría eliminada');
    } catch (error) {
        toast.error("Error al eliminar.");
    }
  };

  // --- Actions Suppliers ---
  const handleSaveSup = async (e) => {
    e.preventDefault();
    try {
        if (editingSup) {
            await api.put(`/suppliers/${editingSup.id}`, supForm);
        } else {
            await api.post('/suppliers', supForm);
        }
        queryClient.invalidateQueries({ queryKey: ['suppliers'] });
        setShowSupForm(false); 
        setSupForm({ name: '', contact_name: '', phone: '', email: '', address: '' }); 
        setEditingSup(null);
        toast.success(editingSup ? 'Proveedor actualizado' : 'Proveedor creado');
    } catch(error) {
         toast.error("Hubo un error al guardar el proveedor.");
    }
  };

  const deleteSup = async (id) => {
    if (!confirm('¿Eliminar proveedor?')) return;
    try {
        await api.delete(`/suppliers/${id}`);
        queryClient.invalidateQueries({ queryKey: ['suppliers'] });
        toast.success('Proveedor eliminado');
    } catch(error) {
         toast.error("Error al eliminar.");
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-sm text-gray-500">Categorías, proveedores y ajustes</p>
      </div>

      <Tabs defaultValue="categories">
        <TabsList>
          <TabsTrigger value="categories"><Tag className="w-3.5 h-3.5 mr-1.5" /> Categorías</TabsTrigger>
          <TabsTrigger value="suppliers"><Truck className="w-3.5 h-3.5 mr-1.5" /> Proveedores</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setCatName(''); setCatDesc(''); setEditingCat(null); setShowCatForm(true); }} size="sm" className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4 mr-1" /> Nueva Categoría
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.isArray(categories) && categories.map(c => (
              <div key={c.id} className="bg-white rounded-xl border p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">{c.name}</p>
                  {c.description && <p className="text-xs text-gray-400">{c.description}</p>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditingCat(c); setCatName(c.name); setCatDesc(c.description || ''); setShowCatForm(true); }} className="p-1.5 rounded-md hover:bg-gray-100">
                    <Pencil className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                  <button onClick={() => deleteCat(c.id)} className="p-1.5 rounded-md hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </button>
                </div>
              </div>
            ))}
            {(!Array.isArray(categories) || categories.length === 0) && <p className="text-gray-400 text-sm col-span-full text-center py-8">No hay categorías</p>}
          </div>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setSupForm({ name: '', contact_name: '', phone: '', email: '', address: '' }); setEditingSup(null); setShowSupForm(true); }} size="sm" className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4 mr-1" /> Nuevo Proveedor
            </Button>
          </div>
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3">Proveedor</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(suppliers) && suppliers.map(s => (
                  <tr key={s.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-gray-500">{s.contact_name || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{s.phone || '—'}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{s.email || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditingSup(s); setSupForm(s); setShowSupForm(true); }} className="p-1.5 rounded-md hover:bg-gray-100"><Pencil className="w-3.5 h-3.5 text-gray-400" /></button>
                        <button onClick={() => deleteSup(s.id)} className="p-1.5 rounded-md hover:bg-red-50"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!Array.isArray(suppliers) || suppliers.length === 0) && <tr><td colSpan={5} className="text-center py-8 text-gray-400 text-sm">No hay proveedores</td></tr>}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Category form */}
      <Dialog open={showCatForm} onOpenChange={() => setShowCatForm(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? 'Editar Categoría' : 'Nueva Categoría'}</DialogTitle>
            <DialogDescription className="sr-only">Formulario para gestionar categorías</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveCat} className="space-y-4">
            <div><Label>Nombre *</Label><Input value={catName} onChange={(e) => setCatName(e.target.value)} required /></div>
            <div><Label>Descripción</Label><Input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowCatForm(false)}>Cancelar</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">Guardar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Supplier form */}
      <Dialog open={showSupForm} onOpenChange={() => setShowSupForm(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSup ? 'Editar Proveedor' : 'Nuevo Proveedor'}</DialogTitle>
            <DialogDescription className="sr-only">Formulario para gestionar proveedores</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveSup} className="space-y-4">
            <div><Label>Nombre *</Label><Input value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Contacto</Label><Input value={supForm.contact_name} onChange={(e) => setSupForm({ ...supForm, contact_name: e.target.value })} /></div>
              <div><Label>Teléfono</Label><Input value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} /></div>
            </div>
            <div><Label>Email</Label><Input type="email" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} /></div>
            <div><Label>Dirección</Label><Input value={supForm.address} onChange={(e) => setSupForm({ ...supForm, address: e.target.value })} /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowSupForm(false)}>Cancelar</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">Guardar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}