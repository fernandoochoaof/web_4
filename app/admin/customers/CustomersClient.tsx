"use client";

import { useState, useActionState, startTransition, useEffect } from "react";
import { Pencil, Trash2, Mail, User, ShieldCheck } from "lucide-react";
import { deleteCustomerAction, updateCustomerAction } from "@/server/actions/customerActions";
import { Button } from "@/components/ui/Button";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

export default function CustomersClient({ initialCustomers }: { initialCustomers: any[] }) {
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [state, formAction, isPending] = useActionState(updateCustomerAction, initialState);

  // Cerrar modal cuando la acción tenga éxito
  useEffect(() => {
    if (state.success) {
      setEditingCustomer(null);
    }
  }, [state.success]);

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este cliente? Esta acción no se puede deshacer.")) {
      startTransition(async () => {
        await deleteCustomerAction(id);
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Cliente</th>
              <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Correo</th>
              <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-500">Fecha Registro</th>
              <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {initialCustomers.map((customer) => (
              <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <User size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{customer.firstName} {customer.lastName}</div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-tighter">ID: {customer.id.slice(-8)}</div>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                    <Mail size={14} className="text-slate-400" />
                    {customer.email}
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 font-medium">
                  {new Date(customer.createdAt).toLocaleDateString()}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingCustomer(customer)}
                      className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      title="Editar cliente"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(customer.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                      title="Eliminar cliente"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {initialCustomers.length === 0 && (
              <tr>
                <td colSpan={4} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-4 text-slate-400">
                    <User size={48} className="opacity-20" />
                    <p className="text-sm font-bold uppercase tracking-widest">No hay clientes registrados</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Edición (Simple) */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="mb-6 flex items-center justify-between border-b pb-4">
              <h3 className="font-montserrat text-xl font-black uppercase tracking-tight text-slate-900">
                Editar Cliente
              </h3>
              <button onClick={() => setEditingCustomer(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                <Trash2 size={20} className="rotate-45" />
              </button>
            </div>

            <form action={formAction} className="space-y-4">
              <input type="hidden" name="id" value={editingCustomer.id} />
              
              <div className="grid grid-cols-2 gap-4">
                <Field label="Nombre" name="firstName" defaultValue={editingCustomer.firstName} />
                <Field label="Apellidos" name="lastName" defaultValue={editingCustomer.lastName} />
              </div>

              <Field label="Correo Electrónico" name="email" defaultValue={editingCustomer.email} type="email" />
              
              <div className="pt-2">
                <Field label="Nueva Contraseña (Opcional)" name="password" type="password" placeholder="••••••••" />
                <p className="mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  Dejar vacío para no cambiar
                </p>
              </div>

              {state.error && (
                <div className="rounded-lg bg-red-50 p-3 text-[10px] font-bold text-red-600 uppercase text-center">
                  {state.error}
                </div>
              )}

              <div className="flex gap-3 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingCustomer(null)}
                  className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  loading={isPending}
                  className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white"
                >
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, name, defaultValue, type = "text", placeholder }: any) {
  return (
    <div>
      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={type !== "password"}
        className="block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-900 focus:border-slate-900 focus:ring-slate-900 transition-all"
      />
    </div>
  );
}
