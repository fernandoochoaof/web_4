"use client";

import { useActionState, useEffect, useState } from "react";
import { createCollectionAction, updateCollectionAction } from "@/server/actions/collectionActions";
import { Button } from "@/components/ui/Button";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

interface CollectionFormProps {
  collection?: any | null;
  availableProducts?: { id: string; name: string; sku: string }[];
  onSuccess?: () => void;
}

export function CollectionForm({ collection, availableProducts = [], onSuccess }: CollectionFormProps) {
  const isEditing = !!collection;
  const action = isEditing ? updateCollectionAction : createCollectionAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  // IDs de productos seleccionados
  const [selectedProducts, setSelectedProducts] = useState<string[]>(
    collection?.products?.map((p: any) => p.id) || []
  );

  useEffect(() => {
    if (state.success && onSuccess) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  const toggleProduct = (id: string) => {
    setSelectedProducts(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  return (
    <form action={formAction} className="space-y-6">
      {isEditing && <input type="hidden" name="id" value={collection.id} />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field
          label="Nombre de Colección *"
          name="name"
          defaultValue={collection?.name}
          placeholder="Ej. Estancia Nórdica"
          error={(state as any).fieldErrors?.name?.[0]}
        />
        <Field
          label="Slug Identificador *"
          name="slug"
          defaultValue={collection?.slug}
          placeholder="ej-estancia-nordica"
          error={(state as any).fieldErrors?.slug?.[0]}
        />
      </div>

      <div>
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">
          Descripción Conceptual
        </label>
        <textarea
          name="description"
          rows={3}
          defaultValue={collection?.description || ""}
          placeholder="Define el estilo y propósito de esta colección..."
          className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm resize-none transition-all"
        />
      </div>

      <Field
        label="URL de Imagen (Background)"
        name="imageUrl"
        type="url"
        defaultValue={collection?.imageUrl || ""}
        placeholder="https://..."
        error={(state as any).fieldErrors?.imageUrl?.[0]}
      />

      {/* Selector de Productos */}
      <div className="space-y-4">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
          Asignar Productos a esta Colección
        </label>
        
        <div className="max-h-60 overflow-y-auto rounded-2xl border border-slate-100 bg-slate-50/50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {availableProducts.map((product) => (
            <label
              key={product.id}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                selectedProducts.includes(product.id)
                  ? "bg-slate-900 border-slate-900 text-white shadow-lg"
                  : "bg-white border-slate-100 text-slate-600 hover:border-slate-300"
              }`}
            >
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-tight">{product.name}</span>
                <span className={`text-[9px] font-bold ${selectedProducts.includes(product.id) ? 'text-slate-400' : 'text-slate-400'}`}>
                  {product.sku}
                </span>
              </div>
              <input
                type="checkbox"
                name="productIds"
                value={product.id}
                checked={selectedProducts.includes(product.id)}
                onChange={() => toggleProduct(product.id)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
            </label>
          ))}
          {availableProducts.length === 0 && (
            <p className="col-span-full text-center py-4 text-xs font-bold text-slate-400 italic">
              No hay productos disponibles en el inventario.
            </p>
          )}
        </div>
        {(state as any).fieldErrors?.productIds && (
          <p className="mt-1 text-xs text-red-600 font-medium">{(state as any).fieldErrors.productIds[0]}</p>
        )}
      </div>

      {state.error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-center">
          <p className="text-xs font-black text-red-600 uppercase tracking-tight">{state.error}</p>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-slate-50">
        <Button type="submit" loading={isPending} className="px-12 py-6 text-xs font-black uppercase tracking-widest bg-slate-900 hover:bg-slate-800 shadow-xl">
          {isEditing ? "Guardar Colección" : "Crear Colección"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, name, error, ...props }: any) {
  return (
    <div>
      <label htmlFor={name} className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">
        {label}
      </label>
      <input 
        id={name} 
        name={name} 
        className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition-all" 
        {...props} 
      />
      {error && <p className="mt-1 text-xs text-red-600 font-bold uppercase tracking-tight">{error}</p>}
    </div>
  );
}
