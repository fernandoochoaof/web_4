"use client";

import { useActionState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { User, MapPin, Phone, ShieldCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { updateCustomerProfile } from "@/server/actions/customerActions";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

export default function ProfileClient({ customer }: { customer: any }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(updateCustomerProfile, initialState);

  const isFromCheckout = searchParams.get("error") === "incomplete_profile";
  const callbackUrl = searchParams.get("callbackUrl");

  // Redirigir de vuelta al checkout si se actualizó con éxito y venía de allí
  useEffect(() => {
    if (state.success && callbackUrl) {
      setTimeout(() => router.push(callbackUrl), 1500);
    }
  }, [state.success, callbackUrl, router]);

  return (
    <div className="max-w-4xl">
      {isFromCheckout && !state.success && (
        <div className="mb-10 rounded-3xl bg-amber-50 p-6 border border-amber-200 flex items-start gap-4 animate-in slide-in-from-top-4 duration-500">
          <AlertCircle className="text-amber-600 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-amber-900 mb-1">Casi listo para pagar</h3>
            <p className="text-sm text-amber-700 font-medium">
              Necesitamos tu número de teléfono y dirección de entrega para poder procesar tu pedido.
              Por favor, completa los campos faltantes a continuación.
            </p>
          </div>
        </div>
      )}

      <form action={formAction} className="space-y-10">
        {/* Información Personal */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8 flex items-center gap-3 border-b border-slate-50 pb-4">
            <User className="text-slate-400" size={20} />
            <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Información Personal</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Nombre" name="firstName" defaultValue={customer.firstName} />
            <Field label="Apellidos" name="lastName" defaultValue={customer.lastName} />
            <Field label="Correo Electrónico" name="email" defaultValue={customer.email} type="email" />
            <Field label="Teléfono (Opcional)" name="phone" defaultValue={customer.phone} placeholder="Ej. 55 1234 5678" />
          </div>
        </section>

        {/* Dirección de Entrega */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8 flex items-center gap-3 border-b border-slate-50 pb-4">
            <MapPin className="text-slate-400" size={20} />
            <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Dirección de Entrega</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Field label="Calle" name="street" defaultValue={customer.street} placeholder="Nombre de la calle" />
            </div>
            <Field label="Número Exterior" name="extNumber" defaultValue={customer.extNumber} />
            <Field label="Número Interior (Opcional)" name="intNumber" defaultValue={customer.intNumber} />
            <Field label="Municipio / Delegación" name="municipality" defaultValue={customer.municipality} />
            <Field label="Estado" name="state" defaultValue={customer.state} />
            <Field label="Código Postal" name="zipCode" defaultValue={customer.zipCode} />
          </div>
        </section>

        {/* Seguridad */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8 flex items-center gap-3 border-b border-slate-50 pb-4">
            <ShieldCheck className="text-slate-400" size={20} />
            <h2 className="font-black text-slate-900 uppercase text-xs tracking-widest">Seguridad</h2>
          </div>
          <div className="max-w-md">
            <PasswordField 
              label="Cambiar Contraseña (Opcional)" 
              name="password" 
              required={false}
            />
            <p className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Deja este campo vacío si no deseas cambiar tu contraseña actual.
            </p>
          </div>
        </section>

        {state.error && (
          <div className="rounded-2xl bg-red-50 p-4 border border-red-100 text-center">
            <p className="text-xs font-black text-red-600 uppercase tracking-tight">{state.error}</p>
          </div>
        )}

        {state.success && (
          <div className="rounded-2xl bg-green-50 p-4 border border-green-100 text-center">
            <p className="text-xs font-black text-green-700 uppercase tracking-tight italic">✓ Perfil actualizado con éxito</p>
          </div>
        )}

        <div className="flex justify-end pt-4">
          <Button 
            type="submit" 
            loading={isPending} 
            className="px-16 py-7 text-xs font-black uppercase tracking-[0.2em] bg-slate-900 hover:bg-slate-800 shadow-2xl rounded-full"
          >
            Guardar Cambios
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, defaultValue, type = "text", placeholder }: any) {
  return (
    <div>
      <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-slate-900 focus:ring-slate-900 transition-all placeholder:text-slate-300"
      />
    </div>
  );
}
