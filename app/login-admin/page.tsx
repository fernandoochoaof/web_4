import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getHeroSettings } from "@/server/services/hero";

export default async function AdminLoginPage() {
  const session = await getSession();
  const settings = await getHeroSettings();

  // Si ya tiene una sesión válida, mandarlo al admin
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4 font-sans antialiased">
      <div className="w-full max-w-md rounded-[2.5rem] bg-white p-10 shadow-2xl overflow-hidden relative border border-white/10">
        {/* Branding Decorativo */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
        
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">
            {settings.logoText}
          </h1>
          <p className="mt-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Acceso Administrativo
          </p>
        </div>

        <LoginForm />

        <div className="mt-12 text-center">
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest leading-relaxed">
            {settings.logoText} © 2026<br/>
            Ebanistería Digital de Alta Precisión
          </p>
        </div>
      </div>
    </div>
  );
}
