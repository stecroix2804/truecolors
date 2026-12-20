import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { serif, sans } from "../fonts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";
import Tracker from "@/components/Tracker";
import { isLang, LANGS } from "@/lib/i18n";
import { getSettings } from "@/lib/data";
import { dbConfigured, siteUrl } from "@/lib/db";
import { SEO } from "@/lib/seo";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const fr = lang === "fr";
  const l = fr ? "fr" : "en";
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: SEO[l].homeTitle, template: "%s · True Colors by Kat" },
    description: SEO[l].homeDesc,
    keywords: fr
      ? ["analyse couleur Luxembourg", "colorimétrie Luxembourg", "analyse couleur Kehlen", "conseil en couleurs", "analyse saisonnière", "color analyst Luxembourg", "Farbberatung Luxemburg"]
      : ["colour analysis Luxembourg", "color analysis Luxembourg", "seasonal colour analysis", "colour analyst Luxembourg", "colour analysis Kehlen", "personal colour consultation", "Farbberatung Luxemburg"],
    openGraph: { siteName: "True Colors by Kat", locale: fr ? "fr_LU" : "en_GB", type: "website", images: ["/logo-square.jpg"] },
    icons: { icon: "/icon-192.png", apple: "/icon-180.png" },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const settings = dbConfigured() ? await getSettings().catch(() => null) : null;
  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Header lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} settings={settings} />
        <Analytics />
        <Tracker />
      </body>
    </html>
  );
}
