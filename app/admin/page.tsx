import { getDashboardStats } from "@/server/services/orders";
import { formatCurrency } from "@/lib/utils";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import { TrendingUp, Clock, AlertTriangle, Package } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };
export const revalidate = 0;

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login-admin");
  }

  const stats = await getDashboardStats();

  const statCards = [
    {
      label: "Ingresos Totales",
      value: formatCurrency(stats.totalRevenue),
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Pedidos Pendientes",
      value: stats.pendingOrders.toString(),
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Stock Crítico",
      value: stats.lowStockProducts.toString(),
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Catálogo Activo",
      value: stats.totalProducts.toString(),
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Resumen Ejecutivo</h1>
        <p className="mt-2 text-sm text-slate-500 font-medium">Indicadores clave de rendimiento para Arko.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className={`rounded-xl ${stat.bg} p-3 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
            <p className="mt-2 text-3xl font-black text-slate-900 tracking-tight">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Sección de bienvenida rápida */}
      <section className="rounded-3xl bg-slate-900 p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 max-w-lg">
          <h2 className="text-2xl font-black uppercase tracking-tight italic">Bienvenido al Centro de Control</h2>
          <p className="mt-4 text-slate-400 text-sm leading-relaxed">
            Desde aquí puedes gestionar el inventario de ebanistería, supervisar los pedidos de MercadoPago y administrar el acceso de tu equipo de diseño. Todo bajo estándares de alta precisión.
          </p>
        </div>
        <div className="absolute right-[-10%] top-[-20%] opacity-10">
           <Package size={300} />
        </div>
      </section>
    </div>
  );
}
