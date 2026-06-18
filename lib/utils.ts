import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Product, Collection, SerializedProduct, SerializedCollection, CollectionWithProducts } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  });
}

export function generateSku(prefix: string, index: number): string {
  return `${prefix.toUpperCase()}-${String(index).padStart(4, "0")}`;
}

// ─────────────────────────────────────────────
// Serialización: convierte tipos Prisma (Decimal, Date)
// a primitivos JSON para pasar a Client Components
// ─────────────────────────────────────────────
export function serializeProduct(p: Product): SerializedProduct {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    description: p.description,
    price: p.price.toNumber(),
    stock: p.stock,
    images: p.images,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function serializeCollection(
  c: CollectionWithProducts
): SerializedCollection {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    isActive: c.isActive,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    products: c.products.map(serializeProduct),
  };
}
