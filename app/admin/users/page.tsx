import { db } from "@/server/db/client";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import UsersClient from "./UsersClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Equipo Arko" };

export default async function UsersPage() {
  const session = await getSession();

  // Verificación de seguridad de nivel Enterprise:
  // Solo los SUPERADMIN pueden ver y gestionar la sección de usuarios.
  if (!session || session.role !== "SUPERADMIN") {
    redirect("/admin");
  }

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      twoFactorEnabled: true,
    }
  });

  return <UsersClient users={users} currentUser={session} />;
}
