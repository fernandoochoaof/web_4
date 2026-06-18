import { type NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db/client";
import { mpClient } from "@/server/api/mercadopago";
import { Payment } from "mercadopago";
import { OrderStatus } from "@prisma/client";

/**
 * POST /api/mercadopago/webhook
 * 
 * Este endpoint procesa las notificaciones IPN (Instant Payment Notifications) 
 * enviadas por MercadoPago. Es fundamental que este endpoint sea idempotente
 * y que maneje la atomicidad de las operaciones de base de datos.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      type?: string;
      data?: { id?: string };
    };

    // Solo nos interesan las notificaciones de pagos ("payment")
    if (body.type !== "payment" || !body.data?.id) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const paymentId = String(body.data.id);
    const paymentClient = new Payment(mpClient);
    
    // Obtener detalles del pago desde MercadoPago para validar la veracidad
    const payment = await paymentClient.get({ id: paymentId });

    const orderId = payment.external_reference;
    const mpStatus = payment.status;

    if (!orderId) {
      console.warn(`[MP_WEBHOOK] Pago ${paymentId} recibido sin external_reference.`);
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Mapeo exhaustivo de estados de MercadoPago a nuestro sistema
    const statusMap: Record<string, OrderStatus> = {
      approved: OrderStatus.APPROVED,
      rejected: OrderStatus.REJECTED,
      cancelled: OrderStatus.CANCELLED,
      pending: OrderStatus.PENDING,
      in_process: OrderStatus.PENDING,
      authorized: OrderStatus.APPROVED,
      refunded: OrderStatus.CANCELLED,
      charged_back: OrderStatus.CANCELLED,
    };

    const targetStatus = statusMap[mpStatus ?? ""] ?? OrderStatus.PENDING;

    // Ejecutar lógica en una transacción para asegurar atomicidad
    await db.$transaction(async (tx) => {
      // 1. Obtener la orden actual
      const currentOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!currentOrder) {
        throw new Error(`Orden ${orderId} no encontrada`);
      }

      // 2. Si la orden ya fue aprobada, no re-procesar (idempotencia)
      // Evitamos decrementar stock dos veces.
      if (currentOrder.status === OrderStatus.APPROVED) {
        console.log(`[MP_WEBHOOK] Orden ${orderId} ya estaba aprobada. Ignorando.`);
        return;
      }

      // 3. Actualizar el estado de la orden
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: targetStatus,
          mpPaymentId: paymentId,
          mpPreferenceId: payment.preference_id,
        },
      });

      // 4. Si el nuevo estado es APPROVED, decrementar el stock
      if (targetStatus === OrderStatus.APPROVED) {
        for (const item of currentOrder.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                decrement: item.quantity,
              },
            },
          });
        }
        console.log(`[MP_WEBHOOK] Orden ${orderId} APROBADA satisfactoriamente.`);
      }
    });

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("[MP_WEBHOOK] Error crítico procesando notificación:", error);
    
    // Devolvemos 200 para que MP considere la notificación como recibida 
    // y no reintente agresivamente si es un error de datos.
    return NextResponse.json(
      { received: true, error: error instanceof Error ? error.message : "internal" }, 
      { status: 200 }
    );
  }
}
