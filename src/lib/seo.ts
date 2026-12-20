import type { Metadata } from "next";
import type { Lang, Service, Settings } from "./types";
import { siteUrl } from "./db";

/** Title, description, canonical address and EN/FR alternates for a public page ("" = home). */
export function pageMeta(lang: Lang, path: string, title: string | undefined, description: string): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: { en: `/en${path}`, fr: `/fr${path}`, "x-default": `/en${path}` },
    },
    openGraph: { description, url: `/${lang}${path}`, ...(title ? { title } : {}) },
  };
}

export const SEO = {
  en: {
    homeTitle: "Colour Analysis Luxembourg · True Colors by Kat (Kehlen)",
    homeDesc: "Personal colour analysis in Luxembourg with Katerina, certified colour analyst in Kehlen. Find your season and your palette among 35 palettes during a 2-hour in-person session. Book online.",
    servicesTitle: "Colour analysis sessions & prices in Luxembourg",
    servicesDesc: "In-person colour analysis in Kehlen, near Luxembourg City: how a session works, duration, price and frequently asked questions. Book and pay online.",
    bookTitle: "Book your colour analysis in Luxembourg",
    bookDesc: "Choose a date and time for your colour analysis session with Katerina in Kehlen, Luxembourg, and pay securely online.",
    blogTitle: "Colour analysis news & tips",
    blogDesc: "Tips, palettes and news about colour analysis from True Colors by Kat in Luxembourg.",
  },
  fr: {
    homeTitle: "Analyse couleur Luxembourg · True Colors by Kat (Kehlen)",
    homeDesc: "Analyse couleur personnalisée au Luxembourg avec Katerina, color analyst certifiée à Kehlen. Trouvez votre saison et votre palette parmi 35 palettes lors d'une séance de 2 heures en personne. Réservation en ligne.",
    servicesTitle: "Séances d'analyse couleur et tarifs au Luxembourg",
    servicesDesc: "Analyse couleur en personne à Kehlen, près de Luxembourg-Ville : déroulement d'une séance, durée, prix et questions fréquentes. Réservez et payez en ligne.",
    bookTitle: "Réserver votre analyse couleur au Luxembourg",
    bookDesc: "Choisissez la date et l'heure de votre séance d'analyse couleur avec Katerina à Kehlen, Luxembourg, et payez en ligne en toute sécurité.",
    blogTitle: "Actualités et conseils en analyse couleur",
    blogDesc: "Conseils, palettes et actualités sur l'analyse couleur par True Colors by Kat au Luxembourg.",
  },
} as const;

/** Business description for search engines (schema.org), shown on the home page. */
export function businessJsonLd(settings: Settings | null, services: Service[], lang: Lang) {
  const base = siteUrl();
  const address = settings?.address ?? "";
  const postal = address.match(/L-\d{4}/)?.[0];
  // "4, rue Bramschhof\nL-8285 Kehlen, Luxembourg" → street "4, rue Bramschhof"
  const street = postal ? address.split(postal)[0].replace(/\s*\n\s*/g, ", ").replace(/[,\s]+$/, "") : "";
  const ig = settings?.instagram || "truecolorsbykat";
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${base}/#business`,
    name: "True Colors by Kat",
    description: SEO[lang].homeDesc,
    url: `${base}/${lang}`,
    logo: `${base}/logo-square.jpg`,
    image: `${base}/logo-square.jpg`,
    ...(settings?.phone ? { telephone: settings.phone.replace(/\s/g, "") } : {}),
    ...(settings?.email ? { email: settings.email } : {}),
    address: {
      "@type": "PostalAddress",
      ...(street ? { streetAddress: street } : {}),
      addressLocality: "Kehlen",
      ...(postal ? { postalCode: postal } : {}),
      addressCountry: "LU",
    },
    geo: { "@type": "GeoCoordinates", latitude: 49.6676, longitude: 6.0356 },
    areaServed: [{ "@type": "Country", name: "Luxembourg" }, { "@type": "City", name: "Luxembourg City" }],
    knowsAbout: ["Colour analysis", "Color analysis", "Analyse couleur", "Colorimétrie", "Seasonal colour analysis", "Farbberatung"],
    knowsLanguage: ["en", "fr"],
    priceRange: "€€",
    sameAs: [`https://www.instagram.com/${ig}/`],
    founder: { "@type": "Person", name: settings?.owner_name || "Katerina", jobTitle: "Color Analyst" },
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      price: (s.price_cents / 100).toFixed(2),
      priceCurrency: "EUR",
      url: `${base}/${lang}/book?service=${s.id}`,
      itemOffered: { "@type": "Service", name: lang === "fr" ? s.name_fr || s.name_en : s.name_en || s.name_fr, serviceType: "Colour analysis" },
    })),
  };
}

export function faqJsonLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}
