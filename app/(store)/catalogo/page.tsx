import { Suspense } from "react";
import { Search } from "lucide-react";
import { getAllProducts } from "@/server/services/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { serializeProduct } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Explora el catálogo completo de mobiliario Arko.",
};

export const dynamic = "force-dynamic";

export default async function CatalogoPage() {
  let serialized = [];
  try {
    const productos = await getAllProducts();
    serialized = productos.map(serializeProduct);
  } catch (error) {
    console.error("[CatalogoPage] Error fetching products:", error);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16 pt-24">
      <div className="container-custom">
        <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">
              Inventario Arko
            </h1>
            <p className="mt-2 text-slate-500">
              {serialized.length} {serialized.length === 1 ? "producto" : "productos"} disponibles
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Buscar SKU o modelo..."
                className="input pl-9 pr-4"
              />
            </div>
          </div>
        </header>

        <Suspense fallback={<ProductGridSkeleton />}>
          {serialized.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {serialized.map((producto) => (
                <ProductCard key={producto.id} product={producto} />
              ))}
            </div>
          )}
        </Suspense>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center">
      <h3 className="text-xl font-bold text-slate-900">Catálogo en preparación</h3>
      <p className="mt-2 text-slate-500">
        No hay productos registrados aún. Agrega el primero desde el panel admin.
      </p>
    </div>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-xl border border-slate-200 bg-white">
          <div className="aspect-[4/3] bg-slate-200" />
          <div className="space-y-2 p-5">
            <div className="h-3 w-16 rounded bg-slate-200" />
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-200" />
            <div className="mt-4 flex justify-between">
              <div className="h-5 w-20 rounded bg-slate-200" />
              <div className="h-8 w-8 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
