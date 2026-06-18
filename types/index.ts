// types/index.ts — Tipos centralizados para toda la aplicación

import type { Product, Collection, Order, OrderItem, OrderStatus } from "@prisma/client";

// ─────────────────────────────────────────────
// Re-exports de modelos Prisma
// ─────────────────────────────────────────────
export type { Product, Collection, Order, OrderItem, OrderStatus };

// ─────────────────────────────────────────────
// Tipos serializados (para pasar a Client Components)
// Decimal → number, Date → string
// ─────────────────────────────────────────────
export interface SerializedProduct {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  images: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedCollection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  products: SerializedProduct[];
}

// ─────────────────────────────────────────────
// Tipos enriquecidos (con relaciones)
// ─────────────────────────────────────────────
export type CollectionWithProducts = Collection & {
  products: Product[];
};

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Product;
  })[];
};

// ─────────────────────────────────────────────
// Carrito de compras
// ─────────────────────────────────────────────
export interface CartItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
}

export interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// ─────────────────────────────────────────────
// Respuestas de Server Actions
// ─────────────────────────────────────────────
export type ActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]>; fields?: Record<string, any> };

// ─────────────────────────────────────────────
// MercadoPago
// ─────────────────────────────────────────────
export interface CheckoutPreferenceResult {
  success: boolean;
  initPoint?: string;
  preferenceId?: string;
  error?: string;
}

// ─────────────────────────────────────────────
// Dashboard / Admin
// ─────────────────────────────────────────────
export interface DashboardStats {
  totalRevenue: number;
  pendingOrders: number;
  lowStockProducts: number;
  totalProducts: number;
}
