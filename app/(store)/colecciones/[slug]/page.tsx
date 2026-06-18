import { notFound } from "next/navigation";
import Link from "next/link";
import { getCollectionBySlug, getAllCollections } from "@/server/services/collections";
import { ProductCard } from "@/components/ui/ProductCard";
import { serializeCollection } from "@/lib/utils";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const collections = await getAllCollections().catch(() => []);
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug).catch(() => null);
  if (!collection) return { title: "Colección no encontrada" };
  return {
    title: collection.name,
    description: collection.description ?? `Productos de la colección ${collection.name}`,
  };
}

export const dynamic = "force-dynamic";

export default async function ColeccionPage({ params }: Props) {
  const { slug } = await params;
  const raw = await getCollectionBySlug(slug);

  if (!raw) notFound();

  const collection = serializeCollection(raw);

  return (
    <div className="min-h-screen bg-slate-50 pb-16 pt-24">
      <div className="container-custom">
        <header className="mb-12 border-b border-slate-200 pb-8">
          <nav className="mb-4 text-xs font-medium uppercase tracking-widest text-slate-400">
            <Link href="/colecciones" className="hover:text-slate-700">
              Colecciones
            </Link>{" "}
            / {collection.name}
          </nav>
          <h1 className="text-4xl font-black uppercase tracking-tight text-slate-900">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="mt-4 max-w-2xl text-lg text-slate-500">{collection.description}</p>
          )}
          <p className="mt-2 text-sm text-slate-400">
            {collection.products.length}{" "}
            {collection.products.length === 1 ? "producto" : "productos"}
          </p>
        </header>

        {collection.products.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center">
            <h3 className="text-xl font-bold text-slate-900">Colección en desarrollo</h3>
            <p className="mt-2 text-slate-500">
              Aún no hay productos asignados a esta línea de diseño.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {collection.products.map((producto) => (
              <ProductCard key={producto.id} product={producto} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
