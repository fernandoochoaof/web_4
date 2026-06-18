"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { registerCustomerAction } from "@/server/actions/customerActions";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerCustomerAction, initialState);

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-20">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-slate-100 bg-white p-10 shadow-xl">
        <div className="text-center">
          <h1 className="font-montserrat text-3xl font-black tracking-tighter text-slate-900 uppercase italic">
            Crear cuenta
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500">
            Únete a la comunidad de Arko
          </p>
        </div>

        {state.success ? (
          <div className="text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">¡Cuenta creada con éxito!</h2>
              <p className="text-sm text-slate-500">Ahora puedes iniciar sesión con tus credenciales.</p>
            </div>
            <Link href="/login" className="block w-full">
              <Button className="w-full py-6 text-xs font-black uppercase tracking-widest bg-slate-900">
                Ir a Iniciar Sesión
              </Button>
            </Link>
          </div>
        ) : (
          <form action={formAction} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">
                  Nombre
                </label>
                <input
                  type="text"
                  name="firstName"
                  required
                  defaultValue={state.success === false ? state.fields?.firstName : ""}
                  className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition-all"
                  placeholder="Nombre"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">
                  Apellidos
                </label>
                <input
                  type="text"
                  name="lastName"
                  required
                  defaultValue={state.success === false ? state.fields?.lastName : ""}
                  className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition-all"
                  placeholder="Apellidos"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">
                Correo Electrónico
              </label>
              <input
                type="email"
                name="email"
                required
                defaultValue={state.success === false ? state.fields?.email : ""}
                className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition-all"
                placeholder="tu@email.com"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PasswordField 
                label="Contraseña"
                name="password"
              />
              <PasswordField 
                label="Confirmar Contraseña"
                name="confirmPassword"
              />
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-tight">
              Mínimo 8 caracteres, incluir mayúsculas, minúsculas y un carácter especial (!@#$%^&*).
            </p>

            {state.error && (
              <div className="rounded-xl bg-red-50 p-4 border border-red-100">
                <p className="text-xs font-black text-red-600 uppercase tracking-tight text-center">{state.error}</p>
              </div>
            )}

            <Button 
              type="submit" 
              loading={isPending}
              className="w-full py-6 text-xs font-black uppercase tracking-widest bg-blue-600 hover:bg-blue-700 shadow-lg mt-4"
            >
              Registrarme
            </Button>
          </form>
        )}

        {!state.success && (
          <div className="text-center pt-4">
            <p className="text-sm font-medium text-slate-500">
              ¿Ya tienes una cuenta?{" "}
              <Link 
                href="/login" 
                className="font-black text-slate-900 hover:text-blue-600 transition-colors"
              >
                Iniciar sesión
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
