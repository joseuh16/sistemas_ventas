import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../api/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";

import { format, startOfMonth, eachDayOfInterval, subMonths } from "date-fns";
import { es } from "date-fns/locale";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Calendar } from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function Reports() {

  const { data: sales = [] } = useQuery({
    queryKey: ["sales"],
    queryFn: async () => {
      const res = await api.get("/sales");
      return res.data;
    }
  });

  const now = new Date();

  const completedSales = sales;

  // ventas del día
  const todaySales = completedSales.filter(s =>
    s.created_date?.startsWith(format(now, "yyyy-MM-dd"))
  );

  // ventas del mes
  const thisMonthSales = completedSales.filter(s =>
    s.created_date?.startsWith(format(now, "yyyy-MM"))
  );

  const totalRevenue = completedSales.reduce(
    (sum, s) => sum + Number(s.total || 0), 0
  );

  // ventas diarias
  const days = eachDayOfInterval({
    start: startOfMonth(now),
    end: now
  });

  const dailySalesData = days.map(day => {

    const dateStr = format(day, "yyyy-MM-dd");

    const daySales = completedSales.filter(s =>
      s.created_date?.startsWith(dateStr)
    );

    return {
      date: format(day, "dd", { locale: es }),
      ventas: daySales.reduce((sum, s) => sum + Number(s.total || 0), 0)
    };

  });

  // ventas mensuales
  const monthlySalesData = Array.from({ length: 6 }, (_, i) => {

    const month = subMonths(now, 5 - i);

    const mStart = format(month, "yyyy-MM");

    const mSales = completedSales.filter(s =>
      s.created_date?.startsWith(mStart)
    );

    return {
      month: format(month, "MMM", { locale: es }),
      ventas: mSales.reduce((sum, s) => sum + Number(s.total || 0), 0)
    };

  });

  // métodos de pago
  const paymentData = ["efectivo", "tarjeta", "transferencia"].map(method => ({

    name: method,
    value: completedSales.filter(s => s.payment_method === method).length

  })).filter(d => d.value > 0);

  return (

    <div className="p-6 space-y-6">

      <div>

        <h1 className="text-2xl font-bold">
          Reportes
        </h1>

        <p className="text-sm text-gray-500">
          Estadísticas de ventas
        </p>

      </div>

      {/* tarjetas */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-gray-500">
            Ventas Hoy
          </p>

          <p className="text-xl font-bold">
            {/* 👇 Aplicamos Number() por seguridad 👇 */}
            ${Number(todaySales.reduce((s, v) => s + (v.total || 0), 0)).toFixed(2)}
          </p>

          <p className="text-xs text-gray-400">
            {todaySales.length} ventas
          </p>

        </div>

        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-gray-500">
            Ventas del Mes
          </p>

          <p className="text-xl font-bold">
            {/* 👇 Aplicamos Number() por seguridad 👇 */}
            ${Number(thisMonthSales.reduce((s, v) => s + (v.total || 0), 0)).toFixed(2)}
          </p>

          <p className="text-xs text-gray-400">
            {thisMonthSales.length} ventas
          </p>

        </div>

        <div className="bg-white p-4 rounded-xl border">
          <p className="text-sm text-gray-500">
            Total Acumulado
          </p>

          <p className="text-xl font-bold">
            {/* 👇 Aquí corregimos el error principal 👇 */}
            ${Number(totalRevenue || 0).toFixed(2)}
          </p>

          <p className="text-xs text-gray-400">
            {completedSales.length} ventas
          </p>

        </div>

      </div>

      {/* tabs */}

      <Tabs defaultValue="daily">

        <TabsList>

          <TabsTrigger value="daily">
            Ventas Diarias
          </TabsTrigger>

          <TabsTrigger value="monthly">
            Ventas Mensuales
          </TabsTrigger>

          <TabsTrigger value="payment">
            Métodos de Pago
          </TabsTrigger>

        </TabsList>

        {/* diaria */}

        <TabsContent value="daily">

          <div className="bg-white border rounded-xl p-4">

            <h3 className="text-sm font-semibold mb-4">
              Ventas Diarias
            </h3>

            <div className="h-72">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart data={dailySalesData}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="date" />

                  <YAxis />

                  <Tooltip />

                  <Bar dataKey="ventas" fill="#10b981" />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

        </TabsContent>

        {/* mensual */}

        <TabsContent value="monthly">

          <div className="bg-white border rounded-xl p-4">

            <h3 className="text-sm font-semibold mb-4">
              Ventas Mensuales
            </h3>

            <div className="h-72">

              <ResponsiveContainer width="100%" height="100%">

                <LineChart data={monthlySalesData}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="month" />

                  <YAxis />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="ventas"
                    stroke="#10b981"
                    strokeWidth={3}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>

        </TabsContent>

        {/* métodos de pago */}

        <TabsContent value="payment">

          <div className="bg-white border rounded-xl p-4">

            <h3 className="text-sm font-semibold mb-4">
              Métodos de Pago
            </h3>

            <div className="h-72">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={paymentData}
                    dataKey="value"
                    outerRadius={100}
                    label
                  >

                    {paymentData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

            </div>

          </div>

        </TabsContent>

      </Tabs>

    </div>

  );

}