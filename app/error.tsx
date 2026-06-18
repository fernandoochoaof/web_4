"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[Client Error]", error);
  }, [error]);

  return (
    <div className="container-custom flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <h2 className="text-2xl font-bold text-slate-900">Algo salió mal</h2>
      <p className="mt-2 text-slate-500">
        Ocurrió un error inesperado. Por favor intenta de nuevo.
      </p>
      <Button className="mt-6" onClick={reset}>
        Reintentar
      </Button>
    </div>
  );
}
