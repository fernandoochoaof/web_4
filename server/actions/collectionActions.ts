"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db/client";
import type { ActionResult } from "@/types";

const CollectionSchema = z.object({
  name: z.string().min(3, "Nombre demasiado corto"),
  slug: z.string().min(3, "Slug demasiado corto").toLowerCase(),
  description: z.string().optional(),
  imageUrl: z.string().url("URL de imagen inválida").optional().or(z.literal("")),
  productIds: z.array(z.string().cuid()).optional().default([]),
});

const UpdateCollectionSchema = CollectionSchema.extend({
  id: z.string().cuid(),
});

export async function createCollectionAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const productIds = formData.getAll("productIds").filter(id => typeof id === "string" && id.trim() !== "") as string[];

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    productIds: productIds,
  };

  const parsed = CollectionSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      error: "Datos inválidos",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const existing = await db.collection.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) {
      return { success: false, error: "Ya existe una colección con ese slug." };
    }

    await db.collection.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        imageUrl: parsed.data.imageUrl || null,
        products: {
          connect: parsed.data.productIds.map(id => ({ id })),
        }
      },
    });

    revalidatePath("/admin/collections");
    revalidatePath("/colecciones");
    return { success: true };
  } catch (error) {
    console.error("[createCollectionAction]", error);
    return { success: false, error: "Error al crear la colección." };
  }
}

export async function updateCollectionAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const productIds = formData.getAll("productIds").filter(id => typeof id === "string" && id.trim() !== "") as string[];

  const rawData = {
    id: formData.get("id"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    productIds: productIds,
  };

  const parsed = UpdateCollectionSchema.safeParse(rawData);

  if (!parsed.success) {
    return { success: false, error: "Datos inválidos" };
  }

  try {
    await db.collection.update({
      where: { id: parsed.data.id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        imageUrl: parsed.data.imageUrl || null,
        products: {
          set: parsed.data.productIds.map(id => ({ id })),
        }
      },
    });

    revalidatePath("/admin/collections");
    revalidatePath("/colecciones");
    return { success: true };
  } catch (error) {
    console.error("[updateCollectionAction]", error);
    return { success: false, error: "Error al actualizar la colección." };
  }
}

export async function deleteCollectionAction(collectionId: string): Promise<ActionResult> {
  try {
    await db.collection.delete({
      where: { id: collectionId },
    });
    revalidatePath("/admin/collections");
    revalidatePath("/colecciones");
    return { success: true };
  } catch (error) {
    console.error("[deleteCollectionAction]", error);
    return { 
      success: false, 
      error: "Error al eliminar la colección." 
    };
  }
}
