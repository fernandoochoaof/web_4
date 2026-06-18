import { getCustomerSession } from "@/server/actions/customerActions";
import { redirect } from "next/navigation";
// Importar aquí tus componentes de checkout reales
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default async function CheckoutPage() {
  const customer = await getCustomerSession();

  // 1. Validar si está loggeado
  if (!customer) {
    redirect("/login?callbackUrl=/checkout");
  }

  // 2. Validar si tiene datos completos (Teléfono + Dirección básica)
  const isProfileIncomplete = 
    !customer.phone || 
    !customer.street || 
    !customer.extNumber || 
    !customer.municipality || 
    !customer.state || 
    !customer.zipCode;

  if (isProfileIncomplete) {
    redirect("/profile?error=incomplete_profile&callbackUrl=/checkout");
  }

  return (
    <div className="container-custom py-20">
      <div className="max-w-4xl mx-auto space-y-10">
        <header>
          <h1 className="font-montserrat text-4xl font-black tracking-tight text-slate-900 uppercase italic">Finalizar Compra</h1>
          <p className="mt-2 text-sm font-medium text-slate-500">Revisa tu pedido y selecciona tu método de pago.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Resumen y Pago (Simulado) */}
          <div className="lg:col-span-2 space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-8">
              <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest mb-4">Datos de Envío</h2>
              <div className="text-sm text-slate-600 space-y-1">
                <p className="font-bold text-slate-900">{customer.firstName} {customer.lastName}</p>
                <p>{customer.street} {customer.extNumber} {customer.intNumber && `Int. ${customer.intNumber}`}</p>
                <p>{customer.municipality}, {customer.state}, CP {customer.zipCode}</p>
                <p className="pt-2 font-mono text-xs">{customer.phone}</p>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-8">
              <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest mb-4">Método de Pago</h2>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">MP</div>
                <p className="text-sm font-bold text-slate-700">Mercado Pago (Crédito / Débito / Efectivo)</p>
              </div>
              <Button className="w-full mt-6 py-6 bg-blue-600 text-xs font-black uppercase tracking-widest">
                Pagar Ahora
              </Button>
            </section>
          </div>

          <aside className="space-y-6">
             <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-xl">
                <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400 mb-6">Resumen de Orden</h3>
                <div className="space-y-4 text-sm font-medium border-b border-slate-800 pb-6 mb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal</span>
                    <span>$0.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Envío</span>
                    <span className="text-green-400 uppercase text-[10px] font-black tracking-widest pt-1">Gratis</span>
                  </div>
                </div>
                <div className="flex justify-between items-end">
                  <span className="font-black uppercase text-xs tracking-widest">Total</span>
                  <span className="text-3xl font-black italic tracking-tighter">$0.00</span>
                </div>
             </div>
             <Link href="/catalogo" className="block text-center text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
               ← Seguir comprando
             </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
