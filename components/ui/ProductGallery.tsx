"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const hasImages = images.length > 0;
  const currentImage = hasImages ? images[currentIndex] : null;

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left) / width) * 100;
    const y = ((e.pageY - top) / height) * 100;
    setMousePos({ x, y });
  };

  const toggleZoom = () => setIsZoomed(!isZoomed);

  if (!hasImages) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-slate-100 shadow-inner">
        <span className="text-xs font-black uppercase tracking-widest text-slate-300">
          Sin Imágenes Disponibles
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Imagen Principal */}
      <div 
        className={cn(
          "relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-100 shadow-inner group cursor-crosshair",
          isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
        )}
        onMouseMove={handleMouseMove}
        onClick={toggleZoom}
      >
        {/* Navegación lateral invisible pero interactiva */}
        {!isZoomed && images.length > 1 && (
          <>
            <div 
              className="absolute inset-y-0 left-0 z-10 w-1/4 cursor-pointer"
              onClick={prevImage}
            />
            <div 
              className="absolute inset-y-0 right-0 z-10 w-1/4 cursor-pointer"
              onClick={nextImage}
            />
            
            {/* Flechas visuales con hover */}
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/80 p-2 text-slate-900 opacity-0 shadow-lg transition-all group-hover:opacity-100 hover:bg-white active:scale-90"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/80 p-2 text-slate-900 opacity-0 shadow-lg transition-all group-hover:opacity-100 hover:bg-white active:scale-90"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Botón de Zoom indicador */}
        <button className="absolute bottom-4 right-4 z-20 rounded-full bg-slate-900/10 p-2 text-slate-900/40 backdrop-blur-sm transition-colors hover:bg-slate-900/20">
          {isZoomed ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>

        {/* Imagen con Efecto Zoom */}
        <div 
          className="h-full w-full transition-transform duration-200"
          style={{
            transform: isZoomed ? 'scale(2.5)' : 'scale(1)',
            transformOrigin: `${mousePos.x}% ${mousePos.y}%`
          }}
        >
          <Image
            src={currentImage!}
            alt={`${name} - Vista ${currentIndex + 1}`}
            fill
            className={cn(
              "object-cover transition-opacity duration-500",
              isZoomed ? "opacity-100" : "opacity-100"
            )}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>

      {/* Miniaturas (Thumbs) */}
      {images.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentIndex(idx);
                setIsZoomed(false);
              }}
              className={cn(
                "relative h-20 w-20 overflow-hidden rounded-lg border-2 transition-all active:scale-95",
                currentIndex === idx 
                  ? "border-slate-900 ring-2 ring-slate-900/10" 
                  : "border-transparent hover:border-slate-200"
              )}
            >
              <Image
                src={img}
                alt={`${name} miniatura ${idx + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
