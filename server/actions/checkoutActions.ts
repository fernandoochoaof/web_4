"use server";

import { z } from "zod";
import { mpPreference } from "@/server/api/mercadopago";
import { db } from "@/server/db/client";
import { env } from "@/lib/env";
import type { CartItem, CheckoutPreferenceResult } from "@/types";

const CartItemSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
  imageUrl: z.string().nullable(),
});

const CheckoutSchema = z.object({
  items: z.array(CartItemSchema).min(1, "El carrito no puede estar vacío"),
  customerName: z.string().min(2, "Nombre requerido"),
  customerEmail: z.string().email("Email inválido"),
});

export async function createCheckoutAction(
  items: CartItem[],
  customerName: string,
  customerEmail: string
): Promise<CheckoutPreferenceResult> {
  const parsed = CheckoutSchema.safeParse({ items, customerName, customerEmail });

  if (!parsed.success) {
    console.error("[Checkout] Error de validación:", parsed.error.flatten());
    return { success: false, error: "Datos del formulario o carrito inválidos." };
  }

  const { items: validItems } = parsed.data;
  const appUrl = env.NEXT_PUBLIC_APP_URL;

  try {
    // 1. Crear la orden en la Base de Datos
    const total = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let order;
    try {
      order = await db.order.create({
        data: {
          total,
          customerEmail: parsed.data.customerEmail,
          customerName: parsed.data.customerName,
          status: "PENDING",
          items: {
            create: validItems.map((item) => ({
              productId: item.id,
              quantity: item.quantity,
              unitPrice: item.price,
            })),
          },
        },
      });
    } catch (dbError) {
      console.error("[Checkout] Error al crear la orden en DB:", dbError);
      return { success: false, error: "Error interno al procesar el pedido. Verifica tu conexión a la base de datos." };
    }

    // 2. Generar Preferencia en MercadoPago
    try {
      const preference = await mpPreference.create({
        body: {
          external_reference: order.id,
          items: validItems.map((item) => ({
            id: item.id,
            title: item.name,
            unit_price: item.price,
            quantity: item.quantity,
            currency_id: "MXN",
          })),
          payer: {
            name: parsed.data.customerName,
            email: parsed.data.customerEmail,
          },
          back_urls: {
            success: `${appUrl}/success`,
            failure: `${appUrl}/failure`,
            pending: `${appUrl}/success?status=pending`,
          },
          auto_return: "approved",
          notification_url: env.MP_WEBHOOK_URL || undefined,
        },
      });

      // 3. Actualizar orden con el ID de preferencia
      await db.order.update({
        where: { id: order.id },
        data: { mpPreferenceId: preference.id },
      });

      return {
        success: true,
        initPoint: preference.init_point ?? undefined,
        preferenceId: preference.id ?? undefined,
      };
    } catch (mpError) {
      console.error("[Checkout] Error de MercadoPago:", mpError);
      return { success: false, error: "Error al conectar con la pasarela de pagos. Verifica tus credenciales de MercadoPago." };
    }

  } catch (error) {
    console.error("[createCheckoutAction] Error inesperado:", error);
    return { success: false, error: "Ocurrió un error inesperado al procesar el pago." };
  }
}
