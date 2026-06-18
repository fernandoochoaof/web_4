import { db } from "@/server/db/client";

export async function getAllCollections() {
  return db.collection.findMany({
    orderBy: { name: "asc" },
    include: {
      products: {
        where: { isActive: true },
        take: 4, // Para el índice solo necesitamos unos pocos
        orderBy: { createdAt: "desc" }
      },
      _count: {
        select: { products: true }
      }
    }
  });
}

export async function getCollectionBySlug(slug: string) {
  return db.collection.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });
}
