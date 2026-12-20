import { pageMeta, SEO } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLang, pick, t } from "@/lib/i18n";
import { getActiveServices } from "@/lib/data";
import { dbConfigured } from "@/lib/db";
import BookingForm from "@/components/BookingForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return pageMeta(lang, "/book", SEO[lang].bookTitle, SEO[lang].bookDesc);
}

export default async function BookPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ service?: string }> }) {
  const { lang } = await params;
  const { service } = await searchParams;
  if (!isLang(lang)) notFound();
  const services = dbConfigured() ? await getActiveServices().catch(() => []) : [];
  return (
    <section className="section">
      <div className="narrow">
        <h1 className="center">{t(lang).booking.title}</h1>
        <BookingForm
          lang={lang}
          initialServiceId={services.some((s) => s.id === service) ? service! : null}
          services={services.map((s) => ({
            id: s.id, name: pick(s, "name", lang), description: pick(s, "description", lang),
            duration: s.duration_minutes, price: s.price_cents,
          }))}
        />
      </div>
    </section>
  );
}
