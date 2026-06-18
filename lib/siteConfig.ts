/**
 * lib/siteConfig.ts
 * Configuración centralizada del sitio para SEO, enlaces y branding.
 */

export const siteConfig = {
  name: "Arko | Mobiliario Modular y Diseño de Vanguardia",
  shortName: "Arko",
  description:
    "Ebanistería y diseño industrial en la CDMX. Soluciones modulares para el hogar contemporáneo.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/og-image.jpg",
  links: {
    instagram: "https://instagram.com/arkomodular",
    facebook: "https://facebook.com/arkomodular",
  },
  contact: {
    email: "hola@arkomodular.com",
    address: "Ciudad de México, México",
  },
  keywords: [
    "muebles modulares",
    "diseño industrial",
    "CDMX",
    "interiorismo",
    "MDF",
    "triplay",
    "Arko Modular",
    "ebanistería",
  ],
};

export type SiteConfig = typeof siteConfig;
