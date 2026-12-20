import { notFound } from "next/navigation";
import { isLang } from "@/lib/i18n";
import { getSettings } from "@/lib/data";
import { dbConfigured } from "@/lib/db";

export const revalidate = 300;
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: "Mentions légales / Legal notice", alternates: { canonical: `/${lang}/legal`, languages: { en: "/en/legal", fr: "/fr/legal" } } };
}

export default async function LegalPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const s = dbConfigured() ? await getSettings().catch(() => null) : null;
  const fr = lang === "fr";
  return (
    <section className="section">
      <div className="narrow">
        <h1>{fr ? "Mentions légales" : "Legal notice"}</h1>
        <h3>{fr ? "Éditrice du site" : "Site publisher"}</h3>
        <p>
          {s?.business_name || "True Colors by Kat"} – {s?.owner_name || "Katerina"}<br />
          {s?.address}<br />
          {fr ? "E-mail" : "Email"} : {s?.email || "truecolorsbykat@gmail.com"}{s?.phone && <><br />{fr ? "Téléphone" : "Phone"} : {s.phone}</>}<br />
          {s?.business_permit && <>{fr ? "Autorisation d'établissement n°" : "Business permit no."} {s.business_permit}<br /></>}
          {s?.vat_number && <>{fr ? "N° TVA" : "VAT no."} : {s.vat_number}</>}
        </p>
        <h3>{fr ? "Hébergement" : "Hosting"}</h3>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA – vercel.com</p>
        <h3>{fr ? "Propriété intellectuelle" : "Intellectual property"}</h3>
        <p>{fr
          ? "Les textes, photos et vidéos de ce site appartiennent à True Colors by Kat et ne peuvent pas être réutilisés sans autorisation."
          : "The texts, photos and videos on this site belong to True Colors by Kat and may not be reused without permission."}</p>
      </div>
    </section>
  );
}
