import { getOrders } from "@/server/services/orders";
import { db } from "@/server/db/client";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import OrdersClient from "./OrdersClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Gestión de Pedidos" };
export const revalidate = 0;

export default async function AdminOrdersPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login-admin");
  }

  const [orders, products, collections] = await Promise.all([
    getOrders(),
    db.product.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.collection.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  // Serialización para el cliente
  const serializedOrders = orders.map(order => ({
    ...order,
    total: order.total.toString(),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map(item => ({
      ...item,
      unitPrice: item.unitPrice.toString(),
      product: {
        ...item.product,
        price: item.product.price.toString(),
        createdAt: item.product.createdAt.toISOString(),
        updatedAt: item.product.updatedAt.toISOString(),
      }
    }))
  }));

  return (
    <OrdersClient 
      initialOrders={serializedOrders} 
      products={products} 
      collections={collections} 
    />
  );
}
