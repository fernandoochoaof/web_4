"use client";

import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { formatCurrency, cn } from "@/lib/utils";

export function CartDrawer() {
  const { items, total, itemCount, isOpen, closeCart, removeItem, updateQty } = useCart();

  console.log("[CartDrawer] isOpen:", isOpen);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-2xl animate-slide-in"
        aria-label="Carrito de compras"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="font-bold text-slate-900">
            Carrito{" "}
            {itemCount > 0 && (
              <span className="ml-1 rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">
                {itemCount}
              </span>
            )}
          </h2>
          <button
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-slate-400">
              <ShoppingBag size={48} className="opacity-30" />
              <p className="font-medium">Tu carrito está vacío</p>
              <Button variant="outline" size="sm" onClick={closeCart}>
                Seguir comprando
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-4 rounded-lg border border-slate-100 p-3"
                >
                  {/* Imagen placeholder */}
                  <div className="h-16 w-16 flex-shrink-0 rounded-md bg-slate-100 flex items-center justify-center">
                    <span className="text-[8px] font-bold uppercase text-slate-300">Arko</span>
                  </div>

                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-sm font-medium text-slate-900 leading-tight">{item.name}</p>
                    <p className="font-mono text-[10px] text-slate-400">{item.sku}</p>
                    <p className="text-sm font-bold text-slate-900">{formatCurrency(item.price)}</p>

                    {/* Controles de cantidad */}
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        aria-label="Reducir cantidad"
                        className="rounded border p-0.5 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        aria-label="Aumentar cantidad"
                        className="rounded border p-0.5 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label="Eliminar producto"
                        className="ml-auto rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t px-6 py-4 space-y-3">
            <div className="flex justify-between text-sm font-medium text-slate-700">
              <span>Subtotal</span>
              <span className="font-black text-slate-900">{formatCurrency(total)}</span>
            </div>
            <Link href="/checkout" onClick={closeCart} className="block">
              <Button className="w-full" size="lg">
                Ir a pagar
              </Button>
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
