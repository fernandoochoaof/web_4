import { getHeroSettings, getFooterSettings } from "@/server/services/hero";
import { getSession } from "@/server/actions/authActions";
import { redirect } from "next/navigation";
import HeroClient from "./HeroClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Personalización" };
export const revalidate = 0;

export default async function AdminHeroPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login-admin");
  }

  const settings = await getHeroSettings();
  const footerSettings = await getFooterSettings();

  return <HeroClient settings={settings} footerSettings={footerSettings} />;
}
