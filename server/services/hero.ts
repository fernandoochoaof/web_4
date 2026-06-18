import { db } from "@/server/db/client";

/**
 * server/services/hero.ts
 */
export async function getHeroSettings() {
  try {
    // Intentamos obtener el único registro de configuración
    // En Prisma, el modelo HeroSettings se accede como db.heroSettings
    let settings = await (db as any).heroSettings.findUnique({
      where: { id: "hero-main" },
    });

    // Si no existe, lo creamos con los valores por defecto actuales de Arko
    if (!settings) {
      settings = await (db as any).heroSettings.create({
        data: {
          id: "hero-main",
          title: "Reinventa tu espacio.",
          subtitle: "Muebles modulares diseñados para la vida moderna. MDF de alta densidad y triplay estructural de la CDMX.",
          backgroundColor: "#0f172a",
          titleFontSize: "text-5xl lg:text-8xl",
          subtitleFontSize: "text-lg",
          titleFontFamily: "font-montserrat",
          subtitleFontFamily: "font-sans",
          containerWidth: "max-w-2xl",
          titleFontWeight: "font-black",
          titleItalic: true,
          subtitleFontWeight: "font-medium",
          subtitleItalic: false,
          slides: [],
        },
      });
    }

    return settings;
  } catch (error) {
    console.error("[getHeroSettings] Error:", error);
    // Fallback profesional para evitar que la página se rompa
    return {
      title: "Arko Modular",
      subtitle: "Ebanistería Digital de Precisión",
      backgroundColor: "#0f172a",
      titleFontSize: "text-5xl lg:text-8xl",
      subtitleFontSize: "text-lg",
      titleFontFamily: "font-montserrat",
      subtitleFontFamily: "font-sans",
      containerWidth: "max-w-2xl",
      titleFontWeight: "font-black",
      titleItalic: true,
      subtitleFontWeight: "font-medium",
      subtitleItalic: false,
      slides: [],
    };
  }
}

export async function getFooterSettings() {
  try {
    // Verificamos si db y footerSettings existen
    if (!db || !(db as any).footerSettings) {
      throw new Error("Prisma client not initialized or model missing");
    }

    let settings = await (db as any).footerSettings.findUnique({
      where: { id: "footer-main" },
    });

    if (!settings) {
      settings = await (db as any).footerSettings.create({
        data: {
          id: "footer-main",
        },
      });
    }

    return settings;
  } catch (error) {
    console.error("[getFooterSettings] Error:", error);
    // Fallback absoluto para evitar que la página se rompa si la tabla no existe aún
    return {
      id: "footer-main",
      backgroundColor: "#0f172a",
      description: "Ebanistería y diseño industrial de precisión. Fabricamos el futuro en la Ciudad de México.",
      email: "contacto@arko.com",
      phone: "",
      address: "CDMX, México",
      fontFamily: "font-sans",
      fontSize: "text-sm",
      fontWeight: "font-medium",
      italic: false,
    };
  }
}
