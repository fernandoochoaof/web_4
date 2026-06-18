import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center">
      <p className="text-8xl font-black text-slate-200">404</p>
      <h1 className="mt-4 text-3xl font-black text-slate-900">Página no encontrada</h1>
      <p className="mt-2 text-slate-500">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-lg bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
      >
        Ir al inicio
      </Link>
    </div>
  );
}
