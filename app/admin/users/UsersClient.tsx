"use client";

import { useActionState, useState, useEffect } from "react";
import { createUserAction, deleteUserAction, generateUser2FAAction, toggleUser2FAAction } from "@/server/actions/userActions";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { UserPlus, Trash2, ShieldCheck, Shield, X, Key, QrCode, RefreshCw } from "lucide-react";
import type { ActionResult } from "@/types";

const initialState: ActionResult = { success: false, error: "" };

interface UsersClientProps {
  users: any[];
  currentUser: any;
}

export default function UsersClient({ users, currentUser }: UsersClientProps) {
  const [showForm, setShowForm] = useState(false);
  const [setup2FAUser, setSetup2FAUser] = useState<any>(null);
  const [qrData, setQrData] = useState<any>(null);
  const [loading2FA, setLoading2FA] = useState(false);
  const [error2FA, setError2FA] = useState("");
  
  const [state, formAction, isPending] = useActionState(createUserAction, initialState);

  useEffect(() => {
    if (state.success) {
      setShowForm(false);
      window.location.reload();
    }
  }, [state.success]);

  const handleDelete = async (userId: string) => {
    if (!confirm("¿Eliminar este acceso administrativo?")) return;
    const result = await deleteUserAction(userId);
    if (result.success) window.location.reload();
    else alert(result.error);
  };

  const handleSetup2FA = async (user: any) => {
    setSetup2FAUser(user);
    setLoading2FA(true);
    setError2FA("");
    setQrData(null);
    try {
      const result = await generateUser2FAAction(user.id);
      if (result.success) {
        setQrData(result.data);
      } else {
        setError2FA(result.error || "No se pudo generar el código QR");
      }
    } catch (err) {
      setError2FA("Error de comunicación con el servidor");
    } finally {
      setLoading2FA(false);
    }
  };

  const handleToggle2FA = async (userId: string, enabled: boolean) => {
    const result = await toggleUser2FAAction(userId, enabled);
    if (result.success) {
      window.location.reload();
    } else {
      alert(result.error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">Gestión de Equipo</h1>
          <p className="mt-1 text-sm text-slate-500 font-medium">Control de accesos administrativos y seguridad 2FA.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-black uppercase tracking-widest text-white transition hover:bg-slate-800 shadow-lg"
          >
            <UserPlus size={16} />
            Añadir Miembro
          </button>
        )}
      </div>

      {showForm && (
        <section className="animate-in fade-in slide-in-from-top-4 duration-300 rounded-2xl border-2 border-slate-900 bg-white p-8 shadow-2xl">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-black text-slate-900 text-xl uppercase tracking-tight">Nuevo Administrador</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
              <X size={24} />
            </button>
          </div>

          <form action={formAction} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Nombre Completo" name="name" placeholder="Ej. Fernando Ochoa" />
              <Field label="Correo Electrónico" name="email" type="email" placeholder="fer@arko.com" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Contraseña Temporal" name="password" type="password" placeholder="••••••••" />
              <div>
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">Rol de Acceso</label>
                <select name="role" className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm">
                  <option value="ADMIN">Administrador (Inventario/Pedidos)</option>
                  <option value="SUPERADMIN">Superadmin (Control Total)</option>
                </select>
              </div>
            </div>

            {state.error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-center">
                <p className="text-xs font-bold text-red-600 uppercase tracking-tight">{state.error}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
               <Button type="submit" loading={isPending} className="px-12 py-6 text-xs font-black uppercase tracking-widest">
                 Registrar Acceso
               </Button>
            </div>
          </form>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div key={user.id} className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md border-t-4 border-t-slate-900">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg ${user.role === 'SUPERADMIN' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-600'}`}>
                {user.role === 'SUPERADMIN' ? <ShieldCheck size={20} /> : <Shield size={20} />}
              </div>
              <div className="flex gap-2">
                {user.twoFactorEnabled && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600" title="2FA Activado">
                    <ShieldCheck size={12} />
                  </span>
                )}
                <Badge variant={user.role === 'SUPERADMIN' ? 'success' : 'default'}>{user.role}</Badge>
              </div>
            </div>

            <h3 className="font-black text-slate-900 uppercase tracking-tight">{user.name}</h3>
            <p className="text-xs text-slate-500 font-medium truncate">{user.email}</p>

            <div className="mt-6 flex flex-col gap-2">
               <button 
                onClick={() => handleSetup2FA(user)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
               >
                 <Key size={14} />
                 Configurar Seguridad 2FA
               </button>
            </div>

            <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-50">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Desde {new Date(user.createdAt).toLocaleDateString('es-MX')}
              </span>
              
              {user.id !== currentUser?.id && (
                <button
                  onClick={() => handleDelete(user.id)}
                  className="p-2 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-all active:scale-95"
                  title="Eliminar acceso"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal 2FA Setup */}
      {setup2FAUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-md rounded-[2.5rem] bg-white p-10 shadow-2xl animate-in zoom-in-95 duration-300 relative">
             <button 
              onClick={() => { setSetup2FAUser(null); setQrData(null); }} 
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 transition-colors"
             >
               <X size={24} />
             </button>

             <div className="text-center space-y-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <QrCode size={28} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-xl uppercase tracking-tight">Seguridad de {setup2FAUser.name.split(' ')[0]}</h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">Gestión de Doble Factor de Autenticación</p>
                </div>

                {loading2FA ? (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <RefreshCw className="animate-spin text-slate-200" size={48} />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Generando llaves...</p>
                  </div>
                ) : error2FA ? (
                  <div className="py-12 text-center space-y-4">
                    <p className="text-sm font-bold text-red-600 uppercase tracking-tight">{error2FA}</p>
                    <Button onClick={() => handleSetup2FA(setup2FAUser)} variant="outline" size="sm">Reintentar</Button>
                  </div>
                ) : qrData ? (
                  <div className="space-y-6">
                    <div className="mx-auto inline-block p-4 rounded-3xl bg-slate-50 border-4 border-slate-100">
                      <img src={qrData.qrCodeUrl} alt="QR Code" className="w-40 h-48 mx-auto" />
                    </div>
                    
                    <div className="text-left space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 block ml-1">Llave Secreta Manual</label>
                      <div className="bg-slate-900 text-blue-400 p-4 rounded-2xl font-mono text-xs break-all text-center tracking-widest">
                        {qrData.secret}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                      {setup2FAUser.twoFactorEnabled ? (
                        <Button 
                          onClick={() => handleToggle2FA(setup2FAUser.id, false)}
                          className="w-full py-6 bg-red-600 hover:bg-red-700 text-[10px] font-black uppercase tracking-widest"
                        >
                          Desactivar 2FA
                        </Button>
                      ) : (
                        <Button 
                          onClick={() => handleToggle2FA(setup2FAUser.id, true)}
                          className="w-full py-6 bg-green-600 hover:bg-green-700 text-[10px] font-black uppercase tracking-widest"
                        >
                          Activar 2FA para este usuario
                        </Button>
                      )}
                      <p className="text-[9px] font-medium text-slate-400 leading-relaxed italic">
                        * Al activar, el usuario deberá usar Google Authenticator en su próximo acceso.
                      </p>
                    </div>
                  </div>
                ) : null}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, name, error, ...props }: any) {
  return (
    <div>
      <label htmlFor={name} className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">
        {label}
      </label>
      <input 
        id={name} 
        name={name} 
        className="block w-full rounded-xl border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm transition-all" 
        {...props} 
      />
    </div>
  );
}
