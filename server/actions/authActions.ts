"use server";

import { cookies } from "next/headers";
import { db } from "@/server/db/client";
import * as bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";

const SESSION_COOKIE = "admin_session";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "Email y contraseña requeridos" };
  }

  try {
    const user = await db.user.findUnique({
      where: { email, isActive: true },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return { success: false, error: "Credenciales inválidas" };
    }

    // Login directo sin 2FA obligatorio en el flujo del usuario
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, user.id, {
      path: "/",
      maxAge: 86400, // 24 horas
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return { success: true };
  } catch (error) {
    console.error("[loginAction]", error);
    return { success: false, error: "Error de servidor al iniciar sesión" };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  revalidatePath("/login-admin");
}

export async function getSession() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value;

  if (!userId) return null;

  return db.user.findUnique({
    where: { id: userId, isActive: true },
    select: { id: true, email: true, name: true, role: true }
  });
}
