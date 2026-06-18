import { getCustomerSession } from "@/server/actions/customerActions";
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const customer = await getCustomerSession();

  if (!customer) {
    redirect("/login");
  }

  return (
    <div className="container-custom py-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-12">
        <h1 className="font-montserrat text-4xl font-black tracking-tight text-slate-900 uppercase italic">
          Tu Perfil
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500">
          Gestiona tus datos personales y direcciones de entrega.
        </p>
      </header>

      <ProfileClient customer={customer} />
    </div>
  );
}
