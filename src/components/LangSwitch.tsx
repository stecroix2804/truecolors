"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Lang } from "@/lib/types";

// Switches language while staying on the same page (e.g. /en/services ↔ /fr/services).
export default function LangSwitch({ lang }: { lang: Lang }) {
  const pathname = usePathname() || `/${lang}`;
  const query = useSearchParams()?.toString();
  const rest = pathname.replace(/^\/(en|fr)(?=\/|$)/, "");
  const href = (l: Lang) => `/${l}${rest}${query ? `?${query}` : ""}`;
  return (
    <span className="lang-switch">
      <Link href={href("en")} className={lang === "en" ? "active" : ""} hrefLang="en">EN</Link>
      {" · "}
      <Link href={href("fr")} className={lang === "fr" ? "active" : ""} hrefLang="fr">FR</Link>
    </span>
  );
}
