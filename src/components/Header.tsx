import Link from "next/link";
import type { Lang } from "@/lib/types";
import { t } from "@/lib/i18n";
import Swatches from "./Swatches";
import LangSwitch from "./LangSwitch";
import { Suspense } from "react";

export default function Header({ lang }: { lang: Lang }) {
  const d = t(lang);
  return (
    <header className="header">
      <Swatches />
      <div className="container">
        <Link href={`/${lang}`} className="brand">
          <img src="/logo.png" alt="True Colors by Kat" width={98} height={48} />
        </Link>
        <nav className="nav">
          <Link className="hide-sm" href={`/${lang}/services`}>{d.nav.services}</Link>
          <Link className="hide-sm" href={`/${lang}/blog`}>{d.nav.blog}</Link>
          <Suspense fallback={null}><LangSwitch lang={lang} /></Suspense>
          <Link className="btn small" href={`/${lang}/book`}>{d.nav.book}</Link>
        </nav>
      </div>
    </header>
  );
}
