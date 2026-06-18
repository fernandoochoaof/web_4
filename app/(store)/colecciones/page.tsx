import { getAllCollections } from "@/server/services/collections";
import { ProductCard } from "@/components/ui/ProductCard";
import { serializeCollection } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colecciones",
  description: "Explora las líneas de diseño Arko.",
};

export const dynamic = "force-dynamic";

export default async function ColeccionesIndexPage() {
  let colecciones = [];
  try {
    const raw = await getAllCollections();
    colecciones = raw.map(serializeCollection);
  } catch (error) {
    console.error("[ColeccionesIndexPage] Error fetching collections:", error);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 pt-24">
      <div className="container-custom">
        <header className="mb-20 text-center">
          <h1 className="text-4xl font-black uppercase tracking-tight text-slate-900">
            Colecciones Arko
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500">
            Líneas de diseño especializadas para optimizar cualquier espacio urbano.
          </p>
        </header>

        {colecciones.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed py-20 text-center text-slate-500">
            Aún no hay colecciones registradas.
          </div>
        ) : (
          <div className="space-y-24">
            {colecciones.map((coleccion) => (
              <section key={coleccion.id}>
                <div className="mb-8 flex items-end justify-between border-b-2 border-slate-900 pb-4">
                  <div>
                    <h2 className="text-3xl font-bold uppercase tracking-tight text-slate-900">
                      {coleccion.name}
                    </h2>
                    {coleccion.description && (
                      <p className="mt-2 text-slate-500">{coleccion.description}</p>
                    )}
                  </div>
                  <a
                    href={`/colecciones/${coleccion.slug}`}
                    className="text-sm font-bold uppercase tracking-wider text-slate-400 transition-colors hover:text-slate-900"
                  >
                    Ver detalles &rarr;
                  </a>
                </div>

                {coleccion.products.length === 0 ? (
                  <p className="text-sm italic text-slate-400">
                    No hay productos en esta colección aún.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {coleccion.products.map((producto) => (
                      <ProductCard key={producto.id} product={producto} />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
