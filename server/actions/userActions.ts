"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db/client";
import { getSession } from "./authActions";
import * as bcrypt from "bcrypt";
import type { ActionResult } from "@/types";
import otplib from 'otplib';
import QRCode from "qrcode";

const { authenticator } = otplib;

const CreateUserSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  role: z.enum(["ADMIN", "SUPERADMIN"]),
});

export async function createUserAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  // Verificación de seguridad: Solo un SUPERADMIN puede crear usuarios
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") {
    return { success: false, error: "No tienes permisos para realizar esta acción." };
  }

  const rawData = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  };

  const parsed = CreateUserSchema.safeParse(rawData);

  if (!parsed.success) {
    return {
      success: false,
      error: "Datos inválidos",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) {
      return { success: false, error: "El correo ya está registrado." };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    await db.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: hashedPassword,
        role: parsed.data.role as any,
      },
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("[createUserAction]", error);
    return { success: false, error: "Error al crear el usuario." };
  }
}

export async function deleteUserAction(userId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") {
    return { success: false, error: "No autorizado." };
  }

  // Evitar que un superadmin se borre a sí mismo
  if (session.id === userId) {
    return { success: false, error: "No puedes eliminar tu propia cuenta maestra." };
  }

  try {
    await db.user.delete({ where: { id: userId } });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("[deleteUserAction]", error);
    return { success: false, error: "Error al eliminar el usuario." };
  }
}

export async function generateUser2FAAction(userId: string): Promise<ActionResult<any>> {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") return { success: false, error: "No autorizado" };

  try {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, error: "Usuario no encontrado" };

    let secret = user.twoFactorSecret;
    if (!secret) {
      secret = authenticator.generateSecret();
      await db.user.update({
        where: { id: userId },
        data: { twoFactorSecret: secret }
      });
    }

    const otpauth = authenticator.keyuri(user.email, "Arko Modular", secret);
    const qrCodeUrl = await QRCode.toDataURL(otpauth);

    return { success: true, data: { qrCodeUrl, secret } };
  } catch (error) {
    console.error("[generateUser2FAAction]", error);
    return { success: false, error: "Error al generar 2FA" };
  }
}

export async function toggleUser2FAAction(userId: string, enabled: boolean): Promise<ActionResult> {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") return { success: false, error: "No autorizado" };

  try {
    await db.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: enabled }
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("[toggleUser2FAAction]", error);
    return { success: false, error: "Error al actualizar estado 2FA" };
  }
}
