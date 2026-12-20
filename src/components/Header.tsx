import Link from "next/link";
import type { Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import Swatches from "./Swatches";

export default function Header({ lang, path = "" }: { lang: Lang; path?: string }) {
  const d = t(lang);
  return (
    <header className="header">
      <Swatches />
      <div className="container">
        <Link href={`/${lang}`} className="brand">
          {/* Replace with the logo: put the file at public/logo.png and use <img src="/logo.png" alt="True Colors by Kat" /> */}
          True Colors <span className="muted" style={{ fontSize: "1rem" }}>by Kat</span>
        </Link>
        <nav className="nav">
          <Link className="hide-sm" href={`/${lang}/services`}>{d.nav.services}</Link>
          <Link className="hide-sm" href={`/${lang}/blog`}>{d.nav.blog}</Link>
          <span className="lang-switch">
            <Link href={`/fr${path}`} className={lang === "fr" ? "active" : ""}>FR</Link>
            {" · "}
            <Link href={`/en${path}`} className={lang === "en" ? "active" : ""}>EN</Link>
          </span>
          <Link className="btn small" href={`/${lang}/book`}>{d.nav.book}</Link>
        </nav>
      </div>
    </header>
  );
}
