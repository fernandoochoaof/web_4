"use client";

import { useState } from "react";
import { CollectionForm } from "@/components/admin/CollectionForm";
import { Badge } from "@/components/ui/Badge";
import { Edit2, Plus, X, FolderTree, Trash2 } from "lucide-react";
import { deleteCollectionAction } from "@/server/actions/collectionActions";

interface CollectionClientProps {
  initialCollections: any[];
  availableProducts: { id: string; name: string; sku: string }[];
}

export default function CollectionClient({ initialCollections, availableProducts }: CollectionClientProps) {
  const [collections, setCollections] = useState(initialCollections);
  const [editingCollection, setEditingCollection] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleEdit = (c: any) => {
    setEditingCollection(c);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar esta colección? Los productos asociados no se borrarán, solo se desvincularán de esta categoría.")) return;

    setIsDeleting(id);
    const result = await deleteCollectionAction(id);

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
            Colecciones y Categorías
          </h1>
          <p className="mt-1 text-sm text-slate-500 font-medium">
            Agrupaciones maestras de productos Arko.
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-black uppercase tracking-widest text-white transition hover:bg-slate-800 shadow-lg"
          >
            <Plus size={16} />
            Nueva Colección
          </button>
        )}
      </div>

      {showForm && (
        <section className="animate-in fade-in slide-in-from-top-4 duration-300 rounded-2xl border-2 border-slate-900 bg-white p-8 shadow-2xl">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-black text-slate-900 text-xl uppercase tracking-tight">
              {editingCollection ? `Editando: ${editingCollection.name}` : "Crear Nueva Colección"}
            </h2>
            <button
              onClick={() => { setShowForm(false); setEditingCollection(null); }}
              className="rounded-full p-2 hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-900"
            >
              <X size={24} />
            </button>
          </div>
          <CollectionForm 
            collection={editingCollection} 
            availableProducts={availableProducts}
            onSuccess={() => {
              setTimeout(() => window.location.reload(), 1000);
            }} 
          />
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((c) => (
          <div key={c.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md border-t-4 border-t-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-900">
                <FolderTree size={20} />
              </div>
              <Badge variant="default">{c._count.products} productos</Badge>
            </div>
            
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{c.name}</h3>
            <p className="mt-1 text-xs font-mono text-slate-400 font-bold">/{c.slug}</p>
            
            {c.description && (
              <p className="mt-4 text-sm text-slate-500 font-medium line-clamp-2 leading-relaxed">{c.description}</p>
            )}

            <div className="mt-8 flex justify-end gap-2 pt-4 border-t border-slate-50">
              <button
                onClick={() => handleEdit(c)}
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
                title="Editar colección"
              >
                <Edit2 size={14} />
              </button>
              <button
                disabled={isDeleting === c.id}
                onClick={() => handleDelete(c.id)}
                className="p-2 rounded-lg bg-white border border-red-100 text-red-400 hover:text-red-600 hover:bg-red-50 transition-all active:scale-95 shadow-sm disabled:opacity-50"
                title="Eliminar colección"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {collections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50">
           <FolderTree size={48} className="text-slate-200 mb-4" />
           <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">No hay colecciones configuradas</p>
        </div>
      )}
    </div>
  );
}
