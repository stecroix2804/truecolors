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

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const fr = lang === "fr";
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: fr ? "True Colors by Kat · Analyse couleur au Luxembourg" : "True Colors by Kat · Colour analysis in Luxembourg", template: "%s · True Colors by Kat" },
    description: fr
      ? "Analyse couleur personnalisée au Luxembourg avec Katerina : découvrez votre saison et votre palette."
      : "Personal colour analysis in Luxembourg with Katerina: discover your season and your palette.",
    alternates: { languages: { en: "/en", fr: "/fr", "x-default": "/en" } },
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
