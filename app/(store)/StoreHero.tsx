"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface StoreHeroProps {
  settings: {
    title: string;
    titleColor: string;
    subtitle: string;
    subtitleColor: string;
    backgroundColor: string;
    titleFontSize: string;
    subtitleFontSize: string;
    titleFontFamily: string;
    subtitleFontFamily: string;
    containerWidth: string;
    titleFontWeight: string;
    titleItalic: boolean;
    subtitleFontWeight: string;
    subtitleItalic: boolean;
    slides: any; // [{ url, link }]
  };
}

export function StoreHero({ settings }: StoreHeroProps) {
  const [currentSlide, setCurrentIndex] = useState(0);
  const slides = (settings.slides as any[]) || [];
  const hasSlides = slides.length > 0;

  // Carrusel Automático
  useEffect(() => {
    if (!hasSlides || slides.length === 1) return;
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000); // 5 segundos por slide

    return () => clearInterval(timer);
  }, [hasSlides, slides.length]);

  return (
    <section 
      className="relative min-h-[70vh] flex flex-col items-center justify-center text-center text-white overflow-hidden"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      {/* Fondo de Imágenes (Carrusel) */}
      {hasSlides && (
        <div className="absolute inset-0 z-0">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={cn(
                "absolute inset-0 transition-opacity duration-1000 ease-in-out",
                index === currentSlide ? "opacity-100" : "opacity-0"
              )}
            >
              <Image
                src={slide.url}
                alt={`Arko Hero ${index + 1}`}
                fill
                priority={index === 0}
                className="object-cover"
              />
              {/* Overlay para legibilidad */}
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
            </div>
          ))}
        </div>
      )}

      {/* Contenido */}
      <div className={cn(
        "container-custom relative z-10 py-24 animate-in fade-in zoom-in-95 duration-700 mx-auto",
        settings.containerWidth
      )}>
        <span className="mb-6 inline-block rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-5 py-1.5 text-[10px] font-black uppercase tracking-[0.3em]">
          Diseño Industrial · CDMX
        </span>
        
        <h1 className={cn(
          "leading-[1.1] tracking-tighter uppercase",
          settings.titleFontSize,
          settings.titleFontFamily,
          settings.titleFontWeight,
          settings.titleItalic && "italic",
          settings.titleColor
        )}>
          {settings.title}
        </h1>
        
        <p className={cn(
          "mx-auto mt-8 leading-relaxed drop-shadow-md",
          settings.subtitleFontSize,
          settings.subtitleFontFamily,
          settings.subtitleFontWeight,
          settings.subtitleItalic && "italic",
          settings.subtitleColor
        )}>
          {settings.subtitle}
        </p>

        <div className="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row">
          <Link 
            href="/catalogo" 
            className="group flex items-center gap-2 rounded-full bg-white px-10 py-5 text-[11px] font-black uppercase tracking-widest text-slate-900 shadow-2xl transition-all hover:scale-105 active:scale-95"
          >
            Ver Catálogo
          </Link>
          
          <Link
            href="/colecciones"
            className="rounded-full border-2 border-white/30 px-10 py-5 text-[11px] font-black uppercase tracking-widest text-white backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white active:scale-95"
          >
            Explorar Colecciones
          </Link>
        </div>

        {/* Indicadores del Carrusel */}
        {hasSlides && slides.length > 1 && (
          <div className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 flex gap-2 pt-10">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  "h-1 transition-all duration-300 rounded-full",
                  i === currentSlide ? "w-8 bg-white" : "w-2 bg-white/30"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Si hay un link global en el slide actual, hacerlo clicable */}
      {hasSlides && slides[currentSlide]?.link && (
        <Link 
          href={slides[currentSlide].link} 
          className="absolute inset-0 z-[5] cursor-pointer"
          aria-label="Ver más sobre esta promoción"
        />
      )}
    </section>
  );
}
