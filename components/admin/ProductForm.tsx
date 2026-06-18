"use client";

import { useActionState, useEffect, useState } from "react";
import { createProductAction, updateProductAction } from "@/server/actions/productActions";
import { Button } from "@/components/ui/Button";
import { Plus, Trash2 } from "lucide-react";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

interface ProductFormProps {
  product?: any | null;
  collections?: { id: string; name: string }[];
  onSuccess?: () => void;
}

export function ProductForm({ product, collections = [], onSuccess }: ProductFormProps) {
  const isEditing = !!product;
  const action = isEditing ? updateProductAction : createProductAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [imageUrls, setImageUrls] = useState<string[]>(
    product?.images?.length > 0 ? product.images : [""]
  );

  // IDs de colecciones seleccionadas
  const [selectedCollections, setSelectedCollections] = useState<string[]>(
    product?.collections?.map((c: any) => c.id) || []
  );

  useEffect(() => {
    if (state.success && onSuccess) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  const addImageField = () => {
    if (imageUrls.length < 6) setImageUrls([...imageUrls, ""]);
  };

  const removeImageField = (index: number) => {
    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls.length > 0 ? newUrls : [""]);
  };

  const updateImageUrl = (index: number, value: string) => {
    const newUrls = [...imageUrls];
    newUrls[index] = value;
    setImageUrls(newUrls);
  };

  const toggleCollection = (id: string) => {
    setSelectedCollections(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  return (
    <form action={formAction} className="space-y-6">
      {isEditing && <input type="hidden" name="id" value={product.id} />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field
          label="SKU *"
          name="sku"
          defaultValue={product?.sku}
          placeholder="ARK-PROD-001"
          error={(state as any).fieldErrors?.sku?.[0]}
        />
        <Field
          label="Nombre *"
          name="name"
          defaultValue={product?.name}
          placeholder="Mesa Oak"
          error={(state as any).fieldErrors?.name?.[0]}
        />
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
          Descripción
        </label>
        <textarea
          name="description"
          rows={3}
          defaultValue={product?.description || ""}
          placeholder="Descripción detallada del producto..."
          className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm sm:leading-6 resize-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field
          label="Precio (MXN) *"
          name="price"
          type="number"
          defaultValue={product?.price}
          placeholder="4500"
          step="0.01"
          min="0"
          error={(state as any).fieldErrors?.price?.[0]}
        />
        <Field
          label="Stock inicial *"
          name="stock"
          type="number"
          defaultValue={product?.stock}
          placeholder="10"
          min="0"
          error={(state as any).fieldErrors?.stock?.[0]}
        />
      </div>

      {/* Selector de Colecciones */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Asignar a Colecciones
        </label>
        <div className="flex flex-wrap gap-2">
          {collections.map((c) => (
            <label
              key={c.id}
              className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                selectedCollections.includes(c.id)
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              <input
                type="checkbox"
                name="collectionIds"
                value={c.id}
                checked={selectedCollections.includes(c.id)}
                onChange={() => toggleCollection(c.id)}
                className="hidden"
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      {/* Sección de Imágenes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Galería de Imágenes (Máx. 6)
          </label>
          <button
            type="button"
            onClick={addImageField}
            disabled={imageUrls.length >= 6}
            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <Plus size={14} />
            Añadir URL
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {imageUrls.map((url, index) => (
            <div key={index} className="flex gap-2">
              <input
                name="images"
                type="url"
                value={url}
                onChange={(e) => updateImageUrl(index, e.target.value)}
                placeholder={`URL de imagen ${index + 1}`}
                className="block w-full rounded-xl border-0 py-2.5 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => removeImageField(index)}
                className="rounded-xl bg-red-50 p-2.5 text-red-600 hover:bg-red-100"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {!state.success && state.error && (
        <div className="rounded-lg bg-red-50 p-3 text-center text-sm font-bold text-red-600">
          {state.error}
        </div>
      )}

      <div className="flex justify-end pt-4">
        <Button type="submit" loading={isPending} className="px-12 py-6 text-xs font-black uppercase tracking-widest">
          {isEditing ? "Guardar cambios" : "Crear producto"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, name, error, ...props }: any) {
  return (
    <div>
      <label htmlFor={name} className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
        {label}
      </label>
      <input 
        id={name} 
        name={name} 
        className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm" 
        {...props} 
      />
      {error && <p className="mt-1 text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
}
