"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/server/db/client";
import type { ActionResult } from "@/types";
import bcrypt from "bcrypt";

const SESSION_COOKIE = "customer_session";

// ── VALIDACIÓN DE CONTRASEÑA ──
// Caracteres especiales permitidos (excluyendo peligrosos como ', ", `, \)
const SAFE_SPECIAL_CHARS = "!@#$%^&*()_+\\-=\\[\\]{};':,.<>/?";
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':,.<>/?])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':,.<>/?]{8,}$/;

function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (password.length < 8) return { isValid: false, error: "La contraseña debe tener al menos 8 caracteres" };
  if (!/[A-Z]/.test(password)) return { isValid: false, error: "Debe contener al menos una mayúscula" };
  if (!/[a-z]/.test(password)) return { isValid: false, error: "Debe contener al menos una minúscula" };
  if (!/[!@#$%^&*()_+\-=\[\]{};':,.<>/?]/.test(password)) return { isValid: false, error: "Debe contener al menos un carácter especial (!@#$%^&*...)" };
  
  // Bloquear caracteres peligrosos explícitamente si se desea un extra de seguridad
  if (/["`\\]/.test(password)) return { isValid: false, error: "La contraseña contiene caracteres no permitidos por seguridad" };
  
  return { isValid: true };
}

export async function getCustomerSession() {
  const cookieStore = await cookies();
  const customerId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!customerId) return null;

  return await db.customer.findUnique({
    where: { id: customerId },
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, street: true, extNumber: true, intNumber: true, municipality: true, state: true, zipCode: true }
  });
}

export async function logoutCustomerAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  revalidatePath("/");
}

export async function registerCustomerAction(_prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  const fields = { firstName, lastName, email };

  if (!firstName || !lastName || !email || !password) {
    return { success: false, error: "Todos los campos son obligatorios", fields };
  }

  if (password !== confirmPassword) {
    return { success: false, error: "Las contraseñas no coinciden", fields };
  }

  const passCheck = validatePassword(password);
  if (!passCheck.isValid) {
    return { success: false, error: passCheck.error || "Contraseña inválida", fields };
  }

  try {
    const existing = await db.customer.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: "Este correo ya está registrado", fields };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.customer.create({
      data: { firstName, lastName, email, password: hashedPassword },
    });

    return { success: true };
  } catch (error: any) {
    console.error("[registerCustomerAction]", error);
    if (error.code === 'P2024' || error.message.includes('Can\'t reach database')) {
      return { success: false, error: "No se pudo conectar a la base de datos. Verifica tu conexión local.", fields };
    }
    return { success: false, error: "Error al crear la cuenta. Inténtalo de nuevo.", fields };
  }
}

export async function loginCustomerAction(_prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "Ingresa correo y contraseña" };
  }

  try {
    const customer = await db.customer.findUnique({ where: { email } });
    
    if (!customer) {
      return { success: false, error: "El cliente no existe" };
    }

    const isValid = await bcrypt.compare(password, customer.password);
    if (!isValid) {
      return { success: false, error: "Contraseña incorrecta" };
    }

    // Guardar sesión en cookie (ID del cliente de forma simple para este demo)
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, customer.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 semana
      path: "/",
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("[loginCustomerAction]", error);
    return { success: false, error: "Error en el servidor al intentar acceder" };
  }
}

export async function deleteCustomerAction(id: string): Promise<ActionResult> {
  try {
    await db.customer.delete({ where: { id } });
    revalidatePath("/admin/customers");
    return { success: true };
  } catch (error) {
    console.error("[deleteCustomerAction]", error);
    return { success: false, error: "Error al eliminar el cliente" };
  }
}

export async function updateCustomerAction(_prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  const id = formData.get("id") as string;
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    const data: any = { firstName, lastName, email };
    if (password && password.trim() !== "") {
      const passCheck = validatePassword(password);
      if (!passCheck.isValid) return { success: false, error: passCheck.error };
      
      data.password = await bcrypt.hash(password, 10);
    }

    await db.customer.update({
      where: { id },
      data,
    });

    revalidatePath("/admin/customers");
    return { success: true };
  } catch (error) {
    console.error("[updateCustomerAction]", error);
    return { success: false, error: "Error al actualizar el cliente" };
  }
}

export async function updateCustomerProfile(_prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  const customer = await getCustomerSession();
  if (!customer) return { success: false, error: "No autorizado" };

  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const street = formData.get("street") as string;
  const extNumber = formData.get("extNumber") as string;
  const intNumber = formData.get("intNumber") as string;
  const municipality = formData.get("municipality") as string;
  const state = formData.get("state") as string;
  const zipCode = formData.get("zipCode") as string;
  const password = formData.get("password") as string;

  try {
    const data: any = {
      firstName,
      lastName,
      email,
      phone,
      street,
      extNumber,
      intNumber,
      municipality,
      state,
      zipCode,
    };

    if (password && password.trim() !== "") {
      const passCheck = validatePassword(password);
      if (!passCheck.isValid) return { success: false, error: passCheck.error };
      
      data.password = await bcrypt.hash(password, 10);
    }

    await db.customer.update({
      where: { id: customer.id },
      data,
    });

    revalidatePath("/");
    revalidatePath("/profile");
    return { success: true };
  } catch (error) {
    console.error("[updateCustomerProfile]", error);
    return { success: false, error: "Error al actualizar el perfil" };
  }
}
