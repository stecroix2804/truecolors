import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, t } from "@/lib/i18n";
import { db } from "@/lib/db";
import ReviewForm from "@/components/ReviewForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

export default async function ReviewPage({ params }: { params: Promise<{ lang: string; token: string }> }) {
  const { lang, token } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang).review;
  const { data: review } = await db().from("reviews").select("submitted_at").eq("token", token).maybeSingle();
  return (
    <section className="section">
      <div className="narrow">
        <h1 className="center">{d.title}</h1>
        {!review ? <p className="center">{d.invalid}</p>
          : review.submitted_at ? <p className="center">{d.already}</p>
          : <>
              <p className="center muted" style={{ fontSize: "1.1rem" }}>{d.intro}</p>
              <ReviewForm token={token} d={d} />
            </>}
      </div>
    </section>
  );
}
