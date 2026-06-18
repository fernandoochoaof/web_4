import { notFound } from "next/navigation";
import { getProductById } from "@/server/services/products";
import { AddToCartButton } from "@/components/ui/AddToCartButton";
import { Badge } from "@/components/ui/Badge";
import { ProductGallery } from "@/components/ui/ProductGallery";
import { formatCurrency, serializeProduct } from "@/lib/utils";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id).catch(() => null);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: product.name,
    description: product.description ?? `Compra ${product.name} en Arko`,
  };
}

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const raw = await getProductById(id);

  if (!raw || !raw.isActive) notFound();

  const product = serializeProduct(raw);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  return (
    <div className="container-custom py-24">
      <nav className="mb-8 text-xs font-medium uppercase tracking-widest text-slate-400">
        <a href="/catalogo" className="hover:text-slate-700">
          Catálogo
        </a>{" "}
        / {product.name}
      </nav>

      <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
        {/* Galería Interactiva de Imágenes */}
        <div>
          <ProductGallery images={product.images} name={product.name} />
        </div>

        {/* Información del Producto */}
        <div className="flex flex-col justify-center space-y-8">
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              Ref. {product.sku}
            </p>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-6xl uppercase leading-none">
              {product.name}
            </h1>
          </div>

          <div className="flex items-center gap-4 border-y border-slate-100 py-6">
            <span className="text-4xl font-light tracking-tighter text-slate-900">
              {formatCurrency(product.price)}
            </span>
            <div className="flex flex-col gap-1">
              {isOutOfStock && <Badge variant="danger">Agotado</Badge>}
              {isLowStock && <Badge variant="warning">Últimas {product.stock} unidades</Badge>}
              {!isOutOfStock && !isLowStock && <Badge variant="success">En Stock</Badge>}
            </div>
          </div>

          {product.description && (
            <div className="prose prose-slate">
              <p className="leading-relaxed text-slate-600 text-lg">{product.description}</p>
            </div>
          )}

          <div className="pt-4">
            <AddToCartButton product={product} />
          </div>

          <div className="rounded-2xl bg-slate-50 p-6 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">
              Información de Entrega
            </h4>
            <p className="text-sm leading-relaxed text-slate-500">
              • Envío especializado en CDMX y área metropolitana.
              <br />
              • Fabricación artesanal: 5 a 10 días hábiles.
              <br />
              • Garantía de ebanistería por 12 meses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
