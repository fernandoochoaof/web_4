import { getAllCustomers } from "@/server/services/customers";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import CustomersClient from "./CustomersClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Gestión de Clientes" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login-admin");
  }

  const customers = await getAllCustomers();

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Gestión de Clientes</h1>
          <p className="mt-2 text-sm text-slate-500 font-medium">Administra las cuentas de los usuarios de la tienda.</p>
        </div>
      </header>

      <CustomersClient initialCustomers={customers} />
    </div>
  );
}
