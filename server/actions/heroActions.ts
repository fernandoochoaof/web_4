"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db/client";
import type { ActionResult } from "@/types";

const FullSettingsSchema = z.object({
  // Logo
  logoText: z.string().min(1),
  logoFontSize: z.string(),
  logoFontFamily: z.string(),
  logoFontWeight: z.string(),
  logoItalic: z.boolean(),
  logoTextColor: z.string(),

  // Hero
  title: z.string().min(3),
  titleColor: z.string(),
  titleFontSize: z.string(),
  titleFontFamily: z.string(),
  titleFontWeight: z.string(),
  titleItalic: z.boolean(),
  
  subtitle: z.string().min(5),
  subtitleColor: z.string(),
  subtitleFontSize: z.string(),
  subtitleFontFamily: z.string(),
  subtitleFontWeight: z.string(),
  subtitleItalic: z.boolean(),
  
  backgroundColor: z.string().startsWith("#"),
  containerWidth: z.string(),
  slides: z.array(z.object({
    url: z.string().url(),
    link: z.string().optional().or(z.literal("")),
  })).max(5),

  // Footer
  footerBackgroundColor: z.string().startsWith("#"),
  footerDescription: z.string().min(1),
  footerEmail: z.string().email(),
  footerPhone: z.string().optional(),
  footerAddress: z.string().min(1),
  footerTextColor: z.string(),
  footerFontFamily: z.string(),
  footerFontSize: z.string(),
  footerFontWeight: z.string(),
  footerItalic: z.boolean(),
});

export async function updateFullSettingsAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  // Recopilar datos de Logo
  const logoText = formData.get("logoText") as string;
  const logoFontSize = formData.get("logoFontSize") as string;
  const logoFontFamily = formData.get("logoFontFamily") as string;
  const logoFontWeight = formData.get("logoFontWeight") as string;
  const logoItalic = formData.get("logoItalic") === "on";
  const logoTextColor = formData.get("logoTextColor") as string;

  // Recopilar datos de Hero
  const title = formData.get("title") as string;
  const titleColor = formData.get("titleColor") as string;
  const titleFontSize = formData.get("titleFontSize") as string;
  const titleFontFamily = formData.get("titleFontFamily") as string;
  const titleFontWeight = formData.get("titleFontWeight") as string;
  const titleItalic = formData.get("titleItalic") === "on";

  const subtitle = formData.get("subtitle") as string;
  const subtitleColor = formData.get("subtitleColor") as string;
  const subtitleFontSize = formData.get("subtitleFontSize") as string;
  const subtitleFontFamily = formData.get("subtitleFontFamily") as string;
  const subtitleFontWeight = formData.get("subtitleFontWeight") as string;
  const subtitleItalic = formData.get("subtitleItalic") === "on";

  const backgroundColor = formData.get("backgroundColor") as string;
  const containerWidth = formData.get("containerWidth") as string;

  const urls = formData.getAll("slide_url") as string[];
  const links = formData.getAll("slide_link") as string[];
  const slides = urls.map((url, i) => ({ url, link: links[i] || "" })).filter(s => s.url.trim() !== "");

  // Recopilar datos de Footer
  const footerBackgroundColor = formData.get("footerBackgroundColor") as string;
  const footerDescription = formData.get("footerDescription") as string;
  const footerEmail = formData.get("footerEmail") as string;
  const footerPhone = formData.get("footerPhone") as string;
  const footerAddress = formData.get("footerAddress") as string;
  const footerTextColor = formData.get("footerTextColor") as string;
  const footerFontFamily = formData.get("footerFontFamily") as string;
  const footerFontSize = formData.get("footerFontSize") as string;
  const footerFontWeight = formData.get("footerFontWeight") as string;
  const footerItalic = formData.get("footerItalic") === "on";

  const parsed = FullSettingsSchema.safeParse({
    logoText, logoFontSize, logoFontFamily, logoFontWeight, logoItalic, logoTextColor,
    title, titleColor, titleFontSize, titleFontFamily, titleFontWeight, titleItalic,
    subtitle, subtitleColor, subtitleFontSize, subtitleFontFamily, subtitleFontWeight, subtitleItalic,
    backgroundColor, containerWidth, slides,
    footerBackgroundColor, footerDescription, footerEmail, footerPhone, footerAddress,
    footerTextColor, footerFontFamily, footerFontSize, footerFontWeight, footerItalic
  });

  if (!parsed.success) {
    console.error(parsed.error.flatten());
    return { success: false, error: "Existen errores en el formulario." };
  }

  try {
    await db.$transaction([
      (db as any).heroSettings.update({
        where: { id: "hero-main" },
        data: {
          logoText: parsed.data.logoText,
          logoFontSize: parsed.data.logoFontSize,
          logoFontFamily: parsed.data.logoFontFamily,
          logoFontWeight: parsed.data.logoFontWeight,
          logoItalic: parsed.data.logoItalic,
          logoTextColor: parsed.data.logoTextColor,
          title: parsed.data.title,
          titleColor: parsed.data.titleColor,
          titleFontSize: parsed.data.titleFontSize,
          titleFontFamily: parsed.data.titleFontFamily,
          titleFontWeight: parsed.data.titleFontWeight,
          titleItalic: parsed.data.titleItalic,
          subtitle: parsed.data.subtitle,
          subtitleColor: parsed.data.subtitleColor,
          subtitleFontSize: parsed.data.subtitleFontSize,
          subtitleFontFamily: parsed.data.subtitleFontFamily,
          subtitleFontWeight: parsed.data.subtitleFontWeight,
          subtitleItalic: parsed.data.subtitleItalic,
          backgroundColor: parsed.data.backgroundColor,
          containerWidth: parsed.data.containerWidth,
          slides: parsed.data.slides,
        }
      }),
      (db as any).footerSettings.update({
        where: { id: "footer-main" },
        data: {
          backgroundColor: parsed.data.footerBackgroundColor,
          description: parsed.data.footerDescription,
          email: parsed.data.footerEmail,
          phone: parsed.data.footerPhone,
          address: parsed.data.footerAddress,
          textColor: parsed.data.footerTextColor,
          fontFamily: parsed.data.footerFontFamily,
          fontSize: parsed.data.footerFontSize,
          fontWeight: parsed.data.footerFontWeight,
          italic: parsed.data.footerItalic,
        }
      })
    ]);

    revalidatePath("/", "layout");
    revalidatePath("/admin/hero");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Error crítico al guardar la configuración." };
  }
}
