import React from "react";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingBag, FolderTree, Users, Palette } from "lucide-react";
import { getSession } from "@/server/actions/authActions";
import { UserNav } from "@/components/admin/UserNav";
import { redirect } from "next/navigation";
import { getHeroSettings, getFooterSettings } from "@/server/services/hero";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/inventory", label: "Inventario", icon: Package },
  { href: "/admin/collections", label: "Colecciones", icon: FolderTree },
  { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
  { href: "/admin/customers", label: "Clientes", icon: Users },
  { href: "/admin/hero", label: "Personalización", icon: Palette },
  { href: "/admin/users", label: "Staff", icon: LayoutDashboard },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  const settings = await getHeroSettings();
  const footerSettings = await getFooterSettings();

  if (!user) {
    redirect("/login-admin");
  }

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans antialiased text-slate-900">
      <div className="flex min-h-screen w-full">
        {/* Sidebar */}
        <aside className="fixed inset-y-0 left-0 w-64 border-r border-slate-800 bg-slate-900 text-slate-300">
          <div className="flex h-16 items-center border-b border-slate-800 px-6">
            <Link 
              href="/admin" 
              className={cn(
                "tracking-tighter text-white uppercase",
                settings.logoFontFamily,
                "text-lg",
                settings.logoFontWeight,
                settings.logoItalic && "italic"
              )}
            >
              {settings.logoText}
            </Link>
            <span className="ml-2 rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-400">
              Admin
            </span>
          </div>

          <nav className="p-4 space-y-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white"
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 border-t border-slate-800 p-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors font-bold uppercase tracking-wider"
            >
              ← Ver tienda
            </Link>
          </div>
        </aside>

        {/* Contenido principal */}
        <main className="ml-64 flex-1">
          <header className="flex h-16 items-center justify-between border-b bg-white px-8 shadow-sm sticky top-0 z-30">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {settings.logoText} · Control de Mando
            </h2>
            <div className="flex items-center gap-4">
              <UserNav user={user} />
            </div>
          </header>
          <section className="p-8">{children}</section>
          
          <footer 
            className="mt-auto py-10 px-8 text-white border-t border-white/5"
            style={{ backgroundColor: footerSettings.backgroundColor }}
          >
            <div className="flex flex-col md:flex-row justify-between items-start gap-8">
              <div className="max-w-xs">
                <h3 className={cn(
                  "mb-2 tracking-tighter uppercase",
                  settings.logoFontFamily,
                  "text-lg",
                  settings.logoFontWeight,
                  settings.logoItalic && "italic"
                )}>
                  {settings.logoText}
                </h3>
                <p className={cn(
                  "text-xs text-slate-400",
                  footerSettings.fontFamily,
                  footerSettings.fontSize,
                  footerSettings.fontWeight,
                  footerSettings.italic && "italic"
                )}>
                  {footerSettings.description}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Contacto Administrativo</p>
                <p className="text-xs font-bold">{footerSettings.email}</p>
                <p className="text-[10px] text-slate-400 mt-1">{footerSettings.address}</p>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5 text-center text-[9px] font-bold uppercase tracking-widest text-slate-600">
              © {new Date().getFullYear()} {settings.logoText} · Panel de Control
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
