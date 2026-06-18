"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/server/db/client";
import type { ActionResult } from "@/types";

/**
 * server/actions/orderActions.ts
 * Gestión administrativa de pedidos.
 */

export async function deleteOrderAction(orderId: string): Promise<ActionResult> {
  try {
    // Eliminar la orden (Prisma gestionará la eliminación de OrderItems por Cascade)
    await db.order.delete({
      where: { id: orderId },
    });

    revalidatePath("/admin/orders");
    revalidatePath("/admin"); // Revalidar dashboard por las estadísticas
    
    return { success: true };
  } catch (error) {
    console.error("[deleteOrderAction]", error);
    return { 
      success: false, 
      error: "Error al eliminar el pedido. Es posible que esté vinculado a registros históricos inamovibles." 
    };
  }
}
