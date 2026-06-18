import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function SuccessPage() {
  return (
    <div className="container-custom flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <CheckCircle size={64} className="mb-6 text-green-500" />
      <h1 className="text-4xl font-black text-slate-900">¡Pago exitoso!</h1>
      <p className="mt-4 max-w-md text-slate-500">
        Recibimos tu pedido. En breve recibirás un correo de confirmación con los detalles.
      </p>
      <div className="mt-8 flex gap-4">
        <Link href="/catalogo" className="btn-primary">
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
