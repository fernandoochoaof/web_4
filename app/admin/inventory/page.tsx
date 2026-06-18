import { db } from "@/server/db/client";
import { getAllCollections } from "@/server/services/collections";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import InventoryClient from "./InventoryClient";
import { serializeProduct } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Inventario" };
export const revalidate = 0;

export default async function InventoryPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login-admin");
  }

  const [products, collections] = await Promise.all([
    db.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { collections: { select: { id: true, name: true } } },
    }),
    getAllCollections(),
  ]);

  // Usamos la utilidad centralizada para garantizar consistencia técnica
  const serializedProducts = products.map(p => ({
    ...serializeProduct(p as any),
    collections: p.collections // Mantenemos la relación para la UI
  }));

  return (
    <InventoryClient 
      initialProducts={serializedProducts} 
      collections={collections.map(c => ({ id: c.id, name: c.name }))} 
    />
  );
}
