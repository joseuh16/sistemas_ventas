import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from "../api/api";

import { DollarSign, Package, AlertTriangle, TrendingUp } from 'lucide-react';

import StatCard from '../components/dashboard/StatCard';
import LowStockAlert from '../components/dashboard/LowStockAlert';
import RecentSales from '../components/dashboard/RecentSales';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

export default function Dashboard() {

  /* =========================
     OBTENER VENTAS
  ========================= */

  const { data: sales = [] } = useQuery({
    queryKey: ['sales'],
    queryFn: async () => {
      const res = await api.get("/sales");
      return res.data.data || res.data;
    }
  });

  /* =========================
     OBTENER PRODUCTOS
  ========================= */

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get("/products");
      return res.data.data || res.data;
    }
  });

  /* =========================
     VENTAS DE HOY
  ========================= */

  const today = new Date().toISOString().split('T')[0];

  const todaySales = sales.filter(s =>
    s.created_at?.startsWith(today) &&
    s.status !== 'cancelada'
  );

  const todayRevenue = todaySales.reduce(
    (sum, s) => sum + Number(s.total || 0),
    0
  );

  /* =========================
     GANANCIA DE HOY
  ========================= */

  const todayProfit = todaySales.reduce((sum, sale) => {

    const items = sale.items || [];

    const saleProfit = items.reduce((itemSum, item) => {

      const product = products.find(p =>
        p.id === item.product_id
      );

      const cost = Number(product?.purchase_price || 0);
      const price = Number(item.unit_price || 0);
      const qty = Number(item.quantity || 0);

      return itemSum + ((price - cost) * qty);

    }, 0);

    return sum + saleProfit;

  }, 0);

  /* =========================
     PRODUCTOS
  ========================= */

  const totalProducts = products.length;

  const lowStockProducts = products.filter(p =>
    p.stock <= (p.min_stock || 10)
  );

  /* =========================
     DATOS PARA GRÁFICA
  ========================= */

  const last7Days = Array.from({ length: 7 }, (_, i) => {

    const d = new Date();
    d.setDate(d.getDate() - (6 - i));

    const dateStr = d.toISOString().split('T')[0];

    const daySales = sales.filter(s =>
      s.created_at?.startsWith(dateStr) &&
      s.status !== 'cancelada'
    );

    return {

      day: d.toLocaleDateString('es-MX', { weekday: 'short' }),

      ventas: daySales.reduce(
        (sum, s) => sum + Number(s.total || 0),
        0
      )

    };

  });

  /* =========================
     UI
  ========================= */

  return (

    <div className="p-4 lg:p-8 space-y-6">

      {/* HEADER */}

      <div>

        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Resumen general de tu negocio
        </p>

      </div>

      {/* STATS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <StatCard
          title="Ventas Hoy"
          value={`$${todayRevenue.toFixed(2)}`}
          subtitle={`${todaySales.length} transacciones`}
          icon={DollarSign}
          color="emerald"
        />

        <StatCard
          title="Ganancia Hoy"
          value={`$${todayProfit.toFixed(2)}`}
          subtitle="Estimado"
          icon={TrendingUp}
          color="blue"
        />

        <StatCard
          title="Productos"
          value={totalProducts}
          subtitle="En catálogo"
          icon={Package}
          color="purple"
        />

        <StatCard
          title="Bajo Stock"
          value={lowStockProducts.length}
          subtitle="Requieren atención"
          icon={AlertTriangle}
          color={lowStockProducts.length > 0 ? 'red' : 'amber'}
        />

      </div>

      {/* GRAFICA + ALERTAS */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* GRAFICA */}

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">

          <h3 className="font-semibold text-sm text-gray-900 mb-4">
            Ventas Últimos 7 Días
          </h3>

          <div className="h-64">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={last7Days}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12 }}
                  stroke="#94a3b8"
                />

                <YAxis
                  tick={{ fontSize: 12 }}
                  stroke="#94a3b8"
                  tickFormatter={(v) => `$${v}`}
                />

                <Tooltip
                  formatter={(v) => [`$${v.toFixed(2)}`, 'Ventas']}
                />

                <Bar
                  dataKey="ventas"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* ALERTA STOCK */}

        <LowStockAlert products={lowStockProducts} />

      </div>

      {/* VENTAS RECIENTES */}

      <RecentSales sales={sales} />

    </div>

  );
}