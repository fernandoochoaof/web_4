"use client";

import { useState } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { Edit2, Plus, X, Trash2 } from "lucide-react";
import { deleteProductAction } from "@/server/actions/productActions";
import type { Product } from "@/types";

interface InventoryClientProps {
  initialProducts: any[];
  collections: { id: string; name: string }[];
}

export default function InventoryClient({ initialProducts, collections }: InventoryClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCloseForm = () => {
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer.")) return;
    
    setIsDeleting(id);
    const result = await deleteProductAction(id);
    
    if (result.success) {
      window.location.reload();
    } else {
      alert(result.error);
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
            Gestión de Inventario
          </h1>
          <p className="mt-1 text-sm text-slate-500 font-medium">
            {products.length} productos registrados en el sistema de Arko
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-black uppercase tracking-widest text-white transition hover:bg-slate-800 shadow-lg"
          >
            <Plus size={16} />
            Nuevo Producto
          </button>
        )}
      </div>

      {showForm && (
        <section className="animate-in fade-in slide-in-from-top-4 duration-300 rounded-2xl border-2 border-slate-900 bg-white p-8 shadow-2xl">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-black text-slate-900 text-xl uppercase tracking-tight">
              {editingProduct ? `Editando: ${editingProduct.name}` : "Registrar producto"}
            </h2>
            <button
              onClick={handleCloseForm}
              className="rounded-full p-2 hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-900"
            >
              <X size={24} />
            </button>
          </div>
          <ProductForm 
            product={editingProduct} 
            collections={collections}
            onSuccess={() => {
              setTimeout(() => window.location.reload(), 1000);
            }} 
          />
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-[0.1em] text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-6 py-5">SKU</th>
                <th className="px-6 py-5">Producto</th>
                <th className="px-6 py-5">Stock</th>
                <th className="px-6 py-5">Precio</th>
                <th className="px-6 py-5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                    Inventario vacío. Comienza agregando un producto.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5 font-mono text-xs text-slate-400 font-black">{product.sku}</td>
                    <td className="px-6 py-5">
                      <p className="font-black text-slate-900 uppercase text-xs tracking-tight">{product.name}</p>
                      {product.collections?.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {product.collections.map((c: any) => (
                            <span key={c.id} className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-500 uppercase">
                              {c.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <Badge
                        variant={
                          product.stock === 0 ? "danger" : product.stock <= 5 ? "warning" : "success"
                        }
                      >
                        {product.stock} uds
                      </Badge>
                    </td>
                    <td className="px-6 py-5 font-bold text-slate-900">
                      {formatCurrency(Number(product.price))}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                          title="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          disabled={isDeleting === product.id}
                          onClick={() => handleDelete(product.id)}
                          className="p-2 rounded-lg bg-white border border-red-100 text-red-400 hover:text-red-600 hover:bg-red-50 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                          title="Eliminar permanentemente"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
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
