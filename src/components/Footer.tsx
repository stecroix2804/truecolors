import Link from "next/link";
import type { Lang, Settings } from "@/lib/types";
import { t } from "@/lib/i18n";

export default function Footer({ lang, settings }: { lang: Lang; settings: Settings | null }) {
  const d = t(lang);
  const ig = settings?.instagram || "truecolorsbykat";
  return (
    <footer className="footer">
      <div className="container cols">
        <div>
          <div style={{ fontFamily: "var(--serif)", fontSize: "1.3rem", color: "var(--ink)" }}>True Colors by Kat</div>
          <div>{settings?.address}</div>
        </div>
        <div>
          <strong>{d.footer.contact}</strong>
          <div><a href={`mailto:${settings?.email || "contact@truecolorsbykat.lu"}`}>{settings?.email || "contact@truecolorsbykat.lu"}</a></div>
          {settings?.phone && <div>{settings.phone}</div>}
          <div><a href={`https://instagram.com/${ig}`} target="_blank" rel="noopener">Instagram @{ig}</a></div>
        </div>
        <div>
          <div><Link href={`/${lang}/legal`}>{d.footer.legal}</Link></div>
          <div><Link href={`/${lang}/privacy`}>{d.footer.privacy}</Link></div>
        </div>
      </div>
      <div className="container" style={{ marginTop: 24 }}>© {new Date().getFullYear()} True Colors by Kat. {d.footer.rights}</div>
    </footer>
  );
}
