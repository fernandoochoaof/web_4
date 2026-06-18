"use client";

import { useState, useRef, useEffect } from "react";
import { logoutAction } from "@/server/actions/authActions";
import { LogOut, User, Image as ImageIcon, Settings } from "lucide-react";

interface UserNavProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export function UserNav({ user }: UserNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logoutAction();
    window.location.assign("/login-admin");
  };

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-xs font-black text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {initials}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200 z-50">
          {/* Info Usuario */}
          <div className="px-4 py-3 border-b border-slate-50 mb-2">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Sesión Activa</p>
            <p className="mt-1 text-sm font-bold text-slate-900 truncate">{user.name}</p>
            <p className="text-[10px] font-medium text-slate-500 truncate">{user.email}</p>
            <div className="mt-2">
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-black uppercase text-indigo-600">
                {user.role}
              </span>
            </div>
          </div>

          {/* Opciones */}
          <div className="space-y-1">
            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">
              <ImageIcon size={16} />
              Cambiar Imagen
            </button>
            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">
              <Settings size={16} />
              Ajustes de Perfil
            </button>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-50">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={16} />
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
