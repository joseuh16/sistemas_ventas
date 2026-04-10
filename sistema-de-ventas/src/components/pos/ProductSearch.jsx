import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ProductSearch({ products, onAddToCart }) {
  const [search, setSearch] = useState('');

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.barcode?.toLowerCase().includes(q) ||
      // 👇 CORRECCIÓN 1: Agregamos .name al filtro
      p.category?.name?.toLowerCase().includes(q)
    );
  }).slice(0, 20);

  return (
    <div className="flex flex-col h-full">
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Buscar producto o escanear código..."
          className="pl-10 bg-gray-50 border-gray-200"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoFocus
        />
      </div>
      <div className="flex-1 overflow-y-auto space-y-1">
        {filtered.map((product) => (
          <button
            key={product.id}
            onClick={() => onAddToCart(product)}
            className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-emerald-50 transition-colors text-left group"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-800 truncate">{product.name}</p>
              <p className="text-xs text-gray-400">
                {/* 👇 CORRECCIÓN 2: Agregamos ?.name para que imprima el texto */}
                {product.barcode && `${product.barcode} · `}{product.category?.name || 'Sin categoría'} · Stock: {product.stock || 0}
              </p>
            </div>
            <div className="flex items-center gap-2 ml-3">
              {/* 👇 CORRECCIÓN 3: Cambiamos sale_price por price (así está en tu BD) */}
              <span className="text-sm font-bold text-gray-900">${Number(product.price || 0).toFixed(2)}</span>
              <div className="w-7 h-7 rounded-md bg-emerald-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Plus className="w-4 h-4 text-white" />
              </div>
            </div>
          </button>
        ))}
        {search && filtered.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-8">No se encontraron productos</p>
        )}
      </div>
    </div>
  );
}