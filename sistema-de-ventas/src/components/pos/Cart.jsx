import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Cart({ items, onUpdateQty, onRemove }) {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-400">Agrega productos al carrito</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto space-y-1">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{item.product_name}</p>
            <p className="text-xs text-gray-400">${item.unit_price?.toFixed(2)} c/u</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateQty(idx, item.quantity - 1)}
              className="w-7 h-7 rounded-md bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
            <button
              onClick={() => onUpdateQty(idx, item.quantity + 1)}
              className="w-7 h-7 rounded-md bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <p className="text-sm font-bold text-gray-900 w-20 text-right">
            ${item.subtotal?.toFixed(2)}
          </p>
          <button onClick={() => onRemove(idx)} className="text-red-400 hover:text-red-600 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}