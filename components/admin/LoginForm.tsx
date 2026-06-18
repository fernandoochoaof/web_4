"use client";

import { useState } from "react";
import { loginAction } from "@/server/actions/authActions";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";

export function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    
    try {
      const result = await loginAction(formData);

      if (result.success) {
        window.location.assign("/admin");
      } else {
        setError(result.error || "Credenciales incorrectas.");
      }
    } catch (err) {
      setError("Error de comunicación con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">
          Correo Institucional
        </label>
        <input
          name="email"
          type="email"
          required
          placeholder="admin@arko.com"
          className="block w-full rounded-2xl border-0 py-4 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 placeholder:text-slate-300 focus:ring-2 focus:ring-inset focus:ring-slate-900 sm:text-sm font-medium transition duration-200 bg-slate-50/50"
        />
      </div>

      <PasswordField 
        label="Clave de Seguridad"
        name="password"
        placeholder="••••••••"
      />

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-center border border-red-100">
          <p className="text-xs font-black text-red-600 uppercase tracking-tight">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        loading={loading}
        className="w-full rounded-full py-7 text-xs font-black uppercase tracking-[0.2em] bg-slate-900 hover:bg-slate-800 shadow-xl"
      >
        Acceder al Sistema
      </Button>
    </form>
  );
}
