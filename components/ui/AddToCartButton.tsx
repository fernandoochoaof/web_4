"use client";

import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import type { SerializedProduct } from "@/types";

interface AddToCartButtonProps {
  product: SerializedProduct;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl,
    });
  };

  return (
    <Button
      size="lg"
      disabled={isOutOfStock}
      onClick={handleAddToCart}
      className="w-full sm:w-auto"
    >
      {isOutOfStock ? "Sin stock" : "Agregar al carrito"}
    </Button>
  );
}
