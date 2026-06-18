import Link from "next/link";
import { XCircle } from "lucide-react";

export default function FailurePage() {
  return (
    <div className="container-custom flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <XCircle size={64} className="mb-6 text-red-500" />
      <h1 className="text-4xl font-black text-slate-900">Pago no completado</h1>
      <p className="mt-4 max-w-md text-slate-500">
        Tu pago no pudo procesarse. No se realizó ningún cargo. Intenta de nuevo o contacta a
        soporte.
      </p>
      <div className="mt-8 flex gap-4">
        <Link href="/checkout" className="btn-primary">
          Intentar de nuevo
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-medium hover:bg-slate-50"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
