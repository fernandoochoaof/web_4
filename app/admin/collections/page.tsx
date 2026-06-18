import { db } from "@/server/db/client";
import { getAllCollections } from "@/server/services/collections";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import CollectionClient from "./CollectionClient";
import { serializeCollection } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Colecciones" };
export const revalidate = 0;

export default async function CollectionsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login-admin");
  }

  const [rawCollections, availableProducts] = await Promise.all([
    getAllCollections(),
    db.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, sku: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // Serializamos para evitar el error de "Decimal objects are not supported"
  const serializedCollections = rawCollections.map((c) => {
    const serialized = serializeCollection(c as any);
    return {
      ...serialized,
      _count: c._count, // Mantenemos el conteo para la UI del admin
      products: c.products.map(p => ({ id: p.id, name: p.name, sku: p.sku })) // Aseguramos que pasamos lo mínimo necesario
    };
  });

  return (
    <CollectionClient 
      initialCollections={serializedCollections} 
      availableProducts={availableProducts} 
    />
  );
}
