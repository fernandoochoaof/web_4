"use client";

import { useState, useMemo } from "react";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Search, Calendar, Package, FolderTree, Mail, Trash2, X } from "lucide-react";
import { deleteOrderAction } from "@/server/actions/orderActions";

interface OrdersClientProps {
  initialOrders: any[];
  products: { id: string; name: string }[];
  collections: { id: string; name: string }[];
}

export default function OrdersClient({ initialOrders, products, collections }: OrdersClientProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Estados de Filtros
  const [filterEmail, setFilterEmail] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterProduct, setFilterProduct] = useState("");
  const [filterCollection, setFilterCollection] = useState("");

  // Lógica de Filtrado Profesional
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesEmail = order.customerEmail.toLowerCase().includes(filterEmail.toLowerCase());
      const matchesDate = filterDate ? order.createdAt.startsWith(filterDate) : true;
      
      const orderProductIds = order.items.map((item: any) => item.productId);
      const matchesProduct = filterProduct ? orderProductIds.includes(filterProduct) : true;

      const orderCollectionIds = order.items.flatMap((item: any) => 
        item.product.collections.map((c: any) => c.id)
      );
      const matchesCollection = filterCollection ? orderCollectionIds.includes(filterCollection) : true;

      return matchesEmail && matchesDate && matchesProduct && matchesCollection;
    });
  }, [orders, filterEmail, filterDate, filterProduct, filterCollection]);

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este pedido permanentemente? Esta acción afectará las estadísticas.")) return;
    
    setIsDeleting(id);
    const result = await deleteOrderAction(id);
    if (result.success) {
      setOrders(prev => prev.filter(o => o.id !== id));
    } else {
      alert(result.error);
    }
    setIsDeleting(null);
  };

  const clearFilters = () => {
    setFilterEmail("");
    setFilterDate("");
    setFilterProduct("");
    setFilterCollection("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">Gestión de Pedidos</h1>
        <p className="mt-1 text-sm text-slate-500 font-medium">Control total sobre las transacciones de Arko.</p>
      </div>

      {/* Barra de Filtros */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Filtros Avanzados</h2>
          <button onClick={clearFilters} className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 flex items-center gap-1">
            <X size={12} /> Limpiar Filtros
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Filtro Email */}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Email del cliente..."
              value={filterEmail}
              onChange={(e) => setFilterEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-slate-200 text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>

          {/* Filtro Fecha */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-slate-200 text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
          </div>

          {/* Filtro Producto */}
          <div className="relative">
            <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select
              value={filterProduct}
              onChange={(e) => setFilterProduct(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-slate-200 text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 appearance-none bg-white"
            >
              <option value="">Todos los productos</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          {/* Filtro Colección */}
          <div className="relative">
            <FolderTree className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select
              value={filterCollection}
              onChange={(e) => setFilterCollection(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-slate-200 text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 appearance-none bg-white"
            >
              <option value="">Todas las colecciones</option>
              {collections.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </section>

      {/* Tabla de Resultados */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-[0.1em] text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-6 py-5">Orden ID / Fecha</th>
                <th className="px-6 py-5">Cliente</th>
                <th className="px-6 py-5">Productos</th>
                <th className="px-6 py-5">Total</th>
                <th className="px-6 py-5">Estado</th>
                <th className="px-6 py-5 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                    No se encontraron pedidos con estos filtros.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5">
                      <p className="font-mono text-[10px] text-slate-400 font-bold mb-1">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs font-bold text-slate-900 uppercase">{new Date(order.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-black text-slate-900 uppercase text-[11px] leading-tight">{order.customerName}</p>
                      <p className="text-[10px] text-slate-500 font-medium lowercase mt-0.5">{order.customerEmail}</p>
                    </td>
                    <td className="px-6 py-5">
                      <div className="space-y-1">
                        {order.items.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-2 text-[10px] font-bold text-slate-600 uppercase">
                            <span className="bg-slate-100 px-1 rounded text-slate-900">{item.quantity}x</span>
                            <span className="truncate max-w-[120px]">{item.product.name}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-5 font-black text-slate-900 tracking-tight">
                      {formatCurrency(Number(order.total))}
                    </td>
                    <td className="px-6 py-5">
                      <Badge variant={order.status === 'APPROVED' ? 'success' : order.status === 'REJECTED' ? 'danger' : 'warning'}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <button
                        disabled={isDeleting === order.id}
                        onClick={() => handleDelete(order.id)}
                        className="p-2 rounded-lg border border-red-50 text-red-400 hover:text-red-600 hover:bg-red-50 transition-all disabled:opacity-50"
                        title="Eliminar pedido"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
