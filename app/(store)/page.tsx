import Link from "next/link";
import { getAllCollections } from "@/server/services/collections";
import { getHeroSettings } from "@/server/services/hero";
import { StoreHero } from "./StoreHero";

export const dynamic = "force-dynamic";

export default async function StoreFront() {
  const [collections, heroSettings] = await Promise.all([
    getAllCollections().catch(() => []),
    getHeroSettings(),
  ]);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Dinámico e Interactivo */}
      <StoreHero settings={heroSettings} />

      {/* Colecciones destacadas */}
      {collections.length > 0 && (
        <section className="container-custom animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
          <div className="mb-12 flex items-end justify-between border-b border-slate-100 pb-8">
            <div>
              <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase italic">Líneas de Diseño</h2>
              <p className="mt-2 text-sm text-slate-500 font-medium">Conceptos para espacios de alta precisión.</p>
            </div>
            <Link
              href="/colecciones"
              className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
            >
              Ver Catálogo Completo &rarr;
            </Link>
          </div>
          
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {collections.slice(0, 6).map((col) => (
              <Link
                key={col.id}
                href={`/colecciones/${col.slug}`}
                className="group relative flex aspect-[16/10] cursor-pointer flex-col justify-end overflow-hidden rounded-3xl bg-slate-100 p-8 shadow-sm transition-all hover:shadow-2xl hover:-translate-y-2"
              >
                {col.imageUrl && (
                  <img 
                    src={col.imageUrl} 
                    alt={col.name} 
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent transition-opacity group-hover:opacity-100" />
                <div className="relative z-10">
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-400 mb-2 block">Colección</span>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">{col.name}</h3>
                  {col.description && (
                    <p className="mt-2 line-clamp-1 text-xs font-medium text-slate-300 uppercase tracking-widest">{col.description}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA Sección de Ventas */}
      <section className="container-custom">
        <div className="rounded-[3rem] bg-blue-600 px-8 py-20 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-4xl font-black tracking-tighter uppercase italic sm:text-6xl">¿Listo para el cambio?</h2>
            <p className="mx-auto mt-6 max-w-xl text-lg font-medium text-blue-100">
              Explora nuestro inventario y encuentra la pieza perfecta para tu hogar u oficina.
            </p>
            <Link 
              href="/catalogo" 
              className="mt-10 inline-flex rounded-full bg-white px-12 py-5 text-[11px] font-black uppercase tracking-widest text-blue-600 shadow-xl transition-all hover:scale-110 active:scale-95"
            >
              Ir al Inventario Completo
            </Link>
          </div>
          {/* Círculo decorativo */}
          <div className="absolute top-[-50%] right-[-10%] w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl" />
        </div>
      </section>
    </div>
  );
}
