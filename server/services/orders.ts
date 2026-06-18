import { db } from "@/server/db/client";
import type { OrderWithItems, DashboardStats } from "@/types";

export async function getOrders() {
  return db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { 
      items: { 
        include: { 
          product: {
            include: { collections: true }
          } 
        } 
      } 
    },
  });
}

export async function getOrderById(id: string) {
  return db.order.findUnique({
    where: { id },
    include: { 
      items: { 
        include: { 
          product: {
            include: { collections: true }
          } 
        } 
      } 
    },
  });
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [revenueResult, pendingOrders, lowStockProducts, totalProducts] = await Promise.all([
    db.order.aggregate({
      where: { status: "APPROVED" },
      _sum: { total: true },
    }),
    db.order.count({ where: { status: "PENDING" } }),
    db.product.count({ where: { stock: { lte: 5 }, isActive: true } }),
    db.product.count({ where: { isActive: true } }),
  ]);

  return {
    totalRevenue: revenueResult._sum.total?.toNumber() ?? 0,
    pendingOrders,
    lowStockProducts,
    totalProducts,
  };
}
