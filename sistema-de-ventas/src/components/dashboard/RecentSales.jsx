import React from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CreditCard, Banknote, ArrowRightLeft } from 'lucide-react';

const paymentIcons = {
  efectivo: Banknote,
  tarjeta: CreditCard,
  transferencia: ArrowRightLeft,
};

export default function RecentSales({ sales }) {
  if (!sales || sales.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="font-semibold text-sm text-gray-900 mb-4">Ventas Recientes</h3>
        <p className="text-sm text-gray-400 text-center py-8">No hay ventas registradas</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <h3 className="font-semibold text-sm text-gray-900 mb-4">Ventas Recientes</h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {sales.slice(0, 10).map((sale) => {
          const PayIcon = paymentIcons[sale.payment_method] || Banknote;
          return (
            <div key={sale.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <PayIcon className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {sale.sale_number || `#${String(sale.id).padStart(6, '0')}`}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {sale.created_date ? format(new Date(sale.created_date), 'dd MMM, HH:mm', { locale: es }) : ''}
                  </p>
                </div>
              </div>
              {/* 👇 AQUÍ ESTÁ LA NUEVA MAGIA: Convertimos a Número primero 👇 */}
              <p className="text-sm font-bold text-gray-900">
                ${Number(sale.total || 0).toFixed(2)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}