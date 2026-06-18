import React from "react";
import Link from "next/link";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { NavCartButton } from "@/components/cart/NavCartButton";
import { getCustomerSession, logoutCustomerAction } from "@/server/actions/customerActions";
import { getHeroSettings, getFooterSettings } from "@/server/services/hero";
import { cn } from "@/lib/utils";

/**
 * StoreLayout - Layout exclusivo para la tienda pública.
 * Contiene el Header, Footer y Carrito.
 */
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCustomerSession();
  const settings = await getHeroSettings();
  const footerSettings = await getFooterSettings();

  return (
    <CartProvider>
      <div className="relative flex min-h-screen flex-col">
        {/* Navbar */}
        <header className="glass sticky top-0 z-40 w-full border-b border-slate-100/50">
          <div className="container-custom flex h-16 items-center justify-between">
            <Link
              href="/"
              className={cn(
                "tracking-tighter transition-opacity hover:opacity-80",
                settings.logoFontFamily,
                settings.logoFontSize,
                settings.logoFontWeight,
                settings.logoItalic && "italic",
                settings.logoTextColor
              )}
            >
              {settings.logoText}
            </Link>

            <nav className="hidden items-center space-x-8 md:flex">
              <Link href="/catalogo" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">
                Catálogo
              </Link>
              <Link href="/colecciones" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors">
                Colecciones
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              {customer ? (
                <div className="flex items-center gap-5">
                  <Link 
                    href="/profile" 
                    className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors"
                  >
                    Perfil
                  </Link>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-900 bg-slate-100 px-3 py-1.5 rounded-full">
                      Bienvenido, {customer.firstName}
                    </span>
                    <form action={logoutCustomerAction}>
                      <button className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors cursor-pointer">
                        Salir
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <Link 
                  href="/login" 
                  className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
                >
                  Iniciar sesión
                </Link>
              )}
              <NavCartButton />
            </div>
          </div>
        </header>

        {/* Contenido dinámico de la tienda */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer 
          className={cn("py-16 mt-auto transition-colors duration-500", footerSettings.textColor)}
          style={{ backgroundColor: footerSettings.backgroundColor }}
        >
          <div className="container-custom grid grid-cols-1 gap-12 md:grid-cols-3">
            <div>
              <h4 className={cn(
                "mb-4 tracking-tighter",
                settings.logoFontFamily,
                "text-2xl",
                settings.logoFontWeight,
                settings.logoItalic && "italic"
              )}>
                {settings.logoText.toUpperCase()}
              </h4>
              <p className={cn(
                "leading-relaxed max-w-xs",
                footerSettings.fontFamily,
                footerSettings.fontSize,
                footerSettings.fontWeight,
                footerSettings.italic && "italic",
                footerSettings.textColor === "text-white" ? "text-slate-300" : "text-slate-600"
              )}>
                {footerSettings.description}
              </p>
            </div>
            <div>
              <h5 className={cn("mb-4 text-[10px] font-black uppercase tracking-[0.2em]", footerSettings.textColor === "text-white" ? "text-slate-500" : "text-slate-400")}>
                Explorar
              </h5>
              <ul className={cn("space-y-3 text-sm", footerSettings.textColor === "text-white" ? "text-slate-400" : "text-slate-500")}>
                <li>
                  <Link href="/catalogo" className="hover:opacity-70 transition-colors font-medium">
                    Catálogo Completo
                  </Link>
                </li>
                <li>
                  <Link href="/colecciones" className="hover:opacity-70 transition-colors font-medium">
                    Líneas de Diseño
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className={cn("mb-4 text-[10px] font-black uppercase tracking-[0.2em]", footerSettings.textColor === "text-white" ? "text-slate-500" : "text-slate-400")}>
                Contacto
              </h5>
              <p className="text-sm font-medium">{footerSettings.email}</p>
              {footerSettings.phone && <p className="text-sm font-medium mt-1">{footerSettings.phone}</p>}
              <p className={cn("text-xs mt-2", footerSettings.textColor === "text-white" ? "text-slate-500" : "text-slate-400")}>{footerSettings.address}</p>
            </div>
          </div>
          <div className={cn("container-custom mt-12 border-t pt-8 text-center text-[10px] font-bold uppercase tracking-widest", 
            footerSettings.textColor === "text-white" ? "border-slate-800 text-slate-600" : "border-slate-200 text-slate-400")}>
            © {new Date().getFullYear()} {settings.logoText} · Todos los derechos reservados.
          </div>
        </footer>

        {/* Carrito Lateral */}
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
