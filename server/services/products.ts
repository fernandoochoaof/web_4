import { db } from "@/server/db/client";
import type { Product } from "@/types";

export async function getAvailableProducts(): Promise<Product[]> {
  return db.product.findMany({
    where: { isActive: true, stock: { gt: 0 } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAllProducts(): Promise<Product[]> {
  return db.product.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductById(id: string): Promise<Product | null> {
  return db.product.findUnique({ where: { id } });
}

export async function getProductBySku(sku: string): Promise<Product | null> {
  return db.product.findUnique({ where: { sku } });
}

export async function getLowStockProducts(threshold = 5): Promise<Product[]> {
  return db.product.findMany({
    where: { stock: { lte: threshold }, isActive: true },
    orderBy: { stock: "asc" },
  });
}

export async function decrementStock(productId: string, quantity: number): Promise<Product> {
  return db.product.update({
    where: { id: productId },
    data: { stock: { decrement: quantity } },
  });
}
