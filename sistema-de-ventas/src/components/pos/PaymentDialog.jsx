import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Banknote, CreditCard, ArrowRightLeft, CheckCircle } from 'lucide-react';

const methods = [
  { value: 'efectivo', label: 'Efectivo', icon: Banknote },
  { value: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
  { value: 'transferencia', label: 'Transferencia', icon: ArrowRightLeft },
];

export default function PaymentDialog({ open, onClose, total, onConfirm, isProcessing }) {
  const [method, setMethod] = useState('efectivo');
  const [amountPaid, setAmountPaid] = useState('');

  const paid = parseFloat(amountPaid) || 0;
  const change = method === 'efectivo' ? Math.max(0, paid - total) : 0;
  const canPay = method !== 'efectivo' || paid >= total;

  const handleConfirm = () => {
    onConfirm({
      payment_method: method,
      amount_paid: method === 'efectivo' ? paid : total,
      change_amount: change,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">Procesar Pago</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Total */}
          <div className="text-center py-4 bg-emerald-50 rounded-xl">
            <p className="text-xs text-emerald-600 font-medium uppercase tracking-wide">Total a Pagar</p>
            <p className="text-4xl font-bold text-emerald-700 mt-1">${total.toFixed(2)}</p>
          </div>

          {/* Payment method */}
          <div className="grid grid-cols-3 gap-2">
            {methods.map((m) => (
              <button
                key={m.value}
                onClick={() => setMethod(m.value)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                  method === m.value
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <m.icon className={`w-5 h-5 ${method === m.value ? 'text-emerald-600' : 'text-gray-400'}`} />
                <span className={`text-xs font-medium ${method === m.value ? 'text-emerald-700' : 'text-gray-500'}`}>
                  {m.label}
                </span>
              </button>
            ))}
          </div>

          {/* Amount paid (cash only) */}
          {method === 'efectivo' && (
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Monto recibido</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="text-lg font-bold text-center h-12"
                autoFocus
              />
              {paid >= total && (
                <div className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-blue-600">Cambio:</span>
                  <span className="text-lg font-bold text-blue-700">${change.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={handleConfirm}
            disabled={!canPay || isProcessing}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Confirmar Pago
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}