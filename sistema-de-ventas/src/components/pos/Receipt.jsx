import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Printer, X } from 'lucide-react';

export default function Receipt({ open, onClose, sale }) {
  if (!sale) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">Ticket de Compra</DialogTitle>
        </DialogHeader>

        <div id="receipt" className="space-y-4 text-sm">
          {/* Store info */}
          <div className="text-center border-b pb-3">
            <h2 className="font-bold text-base">SuperPOS</h2>
            <p className="text-xs text-gray-500">Punto de Venta</p>
            <p className="text-xs text-gray-400 mt-1">
              {format(new Date(sale.created_date || new Date()), 'dd/MM/yyyy HH:mm', { locale: es })}
            </p>
            {/* AQUÍ ESTÁ LA MAGIA 👇 */}
            <p className="text-xs text-gray-400">Venta: {sale.sale_number || String(sale.id).padStart(6, '0')}</p>
          </div>

          {/* Items */}
          <div className="space-y-1 border-b pb-3">
            {sale.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span className="flex-1">{item.product_name} x{item.quantity}</span>
                <span className="font-medium">${item.subtotal?.toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>Subtotal:</span>
              <span>${sale.subtotal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>IVA (16%):</span>
              <span>${sale.tax_amount?.toFixed(2)}</span>
            </div>
            {sale.discount_amount > 0 && (
              <div className="flex justify-between text-xs text-red-600">
                <span>Descuento:</span>
                <span>-${sale.discount_amount?.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base pt-1 border-t">
              <span>Total:</span>
              <span>${sale.total?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 pt-1">
              <span>Método: {sale.payment_method}</span>
              <span>Pagado: ${sale.amount_paid?.toFixed(2)}</span>
            </div>
            {sale.change_amount > 0 && (
              <div className="flex justify-between text-xs font-medium text-blue-600">
                <span>Cambio:</span>
                <span>${sale.change_amount?.toFixed(2)}</span>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-gray-400 pt-2">¡Gracias por su compra!</p>
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            <X className="w-4 h-4 mr-1" /> Cerrar
          </Button>
          <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> Imprimir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}