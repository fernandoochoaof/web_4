"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useCart } from "@/components/cart/CartProvider";
import { formatCurrency } from "@/lib/utils";
import type { SerializedProduct } from "@/types";

interface ProductCardProps {
  product: SerializedProduct;
}

/**
 * ProductCard - Componente profesional con área de clic total.
 * Implementa el patrón de "Master Link" con botón de acción independiente.
 */
export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  // Tomamos la primera imagen de la galería o null si está vacía
  const mainImage = product.images?.[0] || null;

  const handleAddToCart = (e: React.MouseEvent) => {
    // Evitamos que el clic en el botón active el Link de la tarjeta
    e.preventDefault();
    e.stopPropagation();

    addItem({
      id: product.id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: mainImage,
    });
  };

  return (
    <Link 
      href={`/products/${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
    >
      {/* Imagen Destacada */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
              Arko Design
            </span>
          </div>
        )}

        {/* Etiquetas de estado */}
        <div className="absolute left-4 top-4 flex flex-col gap-1 z-10">
          {isOutOfStock && <Badge variant="danger">Agotado</Badge>}
          {isLowStock && <Badge variant="warning">Últimas {product.stock}</Badge>}
        </div>
      </div>

      {/* Información del Producto */}
      <div className="flex flex-1 flex-col p-6">
        <header className="mb-4">
          <p className="mb-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
            {product.sku}
          </p>
          <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
        </header>

        {product.description && (
          <p className="mb-6 line-clamp-2 text-xs leading-relaxed text-slate-500 font-medium">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-50">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Precio</span>
            <span className="text-xl font-black text-slate-900 tracking-tighter">
              {formatCurrency(product.price)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            title="Agregar al carrito"
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white transition-all hover:bg-blue-600 active:scale-90 cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 shadow-md"
          >
            <ShoppingCart size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </Link>
  );
}
