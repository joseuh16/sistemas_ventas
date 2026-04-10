import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function LowStockAlert({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-amber-500" />
        <h3 className="font-semibold text-sm text-gray-900">Productos con Bajo Stock</h3>
        <span className="ml-auto text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
          {products.length}
        </span>
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {products.map((p) => (
          <div key={p.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-gray-50">
            <div>
              <p className="text-sm font-medium text-gray-800">{p.name}</p>
              <p className="text-xs text-gray-400">{p.category || 'Sin categoría'}</p>
            </div>
            <div className="text-right">
              <p className={`text-sm font-bold ${p.stock <= 0 ? 'text-red-600' : 'text-amber-600'}`}>
                {p.stock} uds
              </p>
              <p className="text-[10px] text-gray-400">Mín: {p.min_stock || 10}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}