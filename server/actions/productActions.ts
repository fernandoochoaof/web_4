"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db/client";
import type { ActionResult } from "@/types";

// ─────────────────────────────────────────────
// Schemas de validación
// ─────────────────────────────────────────────
const CreateProductSchema = z.object({
  sku: z.string().min(3, "SKU demasiado corto").toUpperCase(),
  name: z.string().min(3, "Nombre demasiado corto"),
  description: z.string().min(10, "Descripción insuficiente").optional(),
  price: z.coerce.number().positive("El precio debe ser mayor a 0"),
  stock: z.coerce.number().int().nonnegative("Stock inválido"),
  images: z.array(z.string().url("URL de imagen inválida"))
    .max(6, "Máximo 6 imágenes permitidas")
    .optional()
    .default([]),
  collectionIds: z.array(z.string().cuid()).optional().default([]),
});

const UpdateProductSchema = CreateProductSchema.extend({
  id: z.string().cuid("ID de producto inválido"),
});

const UpdateStockSchema = z.object({
  productId: z.string().cuid("ID de producto inválido"),
  stock: z.coerce.number().int().nonnegative("Stock inválido"),
});

// ─────────────────────────────────────────────
// ACCIÓN: Crear producto
// ─────────────────────────────────────────────
export async function createProductAction(
  _prevState: ActionResult<{ id: string }>,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const images = formData.getAll("images").filter(url => typeof url === "string" && url.trim() !== "") as string[];
  const collectionIds = formData.getAll("collectionIds").filter(id => typeof id === "string" && id.trim() !== "") as string[];

  const rawData = {
    sku: formData.get("sku"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    images: images,
    collectionIds: collectionIds,
  };

  const parsed = CreateProductSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      error: "Datos inválidos. Revisa los campos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const existing = await db.product.findUnique({ where: { sku: parsed.data.sku } });
    if (existing) {
      return { success: false, error: "Ya existe un producto con ese SKU." };
    }

    const product = await db.product.create({
      data: {
        sku: parsed.data.sku,
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        price: parsed.data.price,
        stock: parsed.data.stock,
        images: parsed.data.images,
        collections: {
          connect: parsed.data.collectionIds.map(id => ({ id })),
        },
      },
    });

    revalidatePath("/admin/inventory");
    revalidatePath("/catalogo");

    return { success: true, data: { id: product.id } };
  } catch (error) {
    console.error("[createProductAction]", error);
    return { success: false, error: "Error al guardar el producto." };
  }
}

// ─────────────────────────────────────────────
// ACCIÓN: Actualizar producto
// ─────────────────────────────────────────────
export async function updateProductAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const images = formData.getAll("images").filter(url => typeof url === "string" && url.trim() !== "") as string[];
  const collectionIds = formData.getAll("collectionIds").filter(id => typeof id === "string" && id.trim() !== "") as string[];

  const rawData = {
    id: formData.get("id"),
    sku: formData.get("sku"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    images: images,
    collectionIds: collectionIds,
  };

  const parsed = UpdateProductSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      error: "Datos inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await db.product.update({
      where: { id: parsed.data.id },
      data: {
        sku: parsed.data.sku,
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        price: parsed.data.price,
        stock: parsed.data.stock,
        images: parsed.data.images,
        collections: {
          set: parsed.data.collectionIds.map(id => ({ id })),
        },
      },
    });

    revalidatePath("/admin/inventory");
    revalidatePath("/catalogo");

    return { success: true };
  } catch (error) {
    console.error("[updateProductAction]", error);
    return { success: false, error: "Error al actualizar el producto." };
  }
}

// ─────────────────────────────────────────────
// ACCIÓN: Actualizar stock
// ─────────────────────────────────────────────
export async function updateStockAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = UpdateStockSchema.safeParse({
    productId: formData.get("productId"),
    stock: formData.get("stock"),
  });

  if (!parsed.success) {
    return { success: false, error: "Datos inválidos" };
  }

  try {
    await db.product.update({
      where: { id: parsed.data.productId },
      data: { stock: parsed.data.stock },
    });

    revalidatePath("/admin/inventory");
    return { success: true };
  } catch (error) {
    console.error("[updateStockAction]", error);
    return { success: false, error: "Error al actualizar el stock." };
  }
}

// ─────────────────────────────────────────────
// ACCIÓN: Eliminar producto (Permanente)
// ─────────────────────────────────────────────
export async function deleteProductAction(productId: string): Promise<ActionResult> {
  try {
    await db.product.delete({
      where: { id: productId },
    });
    revalidatePath("/admin/inventory");
    revalidatePath("/catalogo");
    return { success: true };
  } catch (error) {
    console.error("[deleteProductAction]", error);
    return { 
      success: false, 
      error: "No se puede eliminar un producto que ya tiene órdenes de compra asociadas. Prueba desactivándolo en su lugar." 
    };
  }
}
