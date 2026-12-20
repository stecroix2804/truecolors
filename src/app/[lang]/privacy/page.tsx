import { notFound } from "next/navigation";
import { isLang } from "@/lib/i18n";
import { getSettings } from "@/lib/data";
import { dbConfigured } from "@/lib/db";

export const revalidate = 300;
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: "Confidentialité / Privacy", alternates: { canonical: `/${lang}/privacy`, languages: { en: "/en/privacy", fr: "/fr/privacy" } } };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const s = dbConfigured() ? await getSettings().catch(() => null) : null;
  const email = s?.email || "truecolorsbykat@gmail.com";
  if (lang === "fr") return (
    <section className="section"><div className="narrow">
      <h1>Politique de confidentialité</h1>
      <p>Responsable du traitement : {s?.business_name || "True Colors by Kat"}, {s?.owner_name || "Katerina"}{s?.address ? `, ${s.address}` : ""}. Contact : {email}.</p>
      <h3>Données collectées</h3>
      <p>Lors d'une réservation : prénom, nom, e-mail, téléphone, message éventuel, date de rendez-vous, et le résultat de votre analyse couleur (votre saison) ajouté après la séance. Le paiement est traité par Stripe : nous ne voyons jamais votre numéro de carte.</p>
      <h3>Pourquoi</h3>
      <p>Pour gérer votre rendez-vous, vous envoyer la confirmation et la facture (exécution du contrat), et respecter nos obligations comptables (obligation légale).</p>
      <h3>Durée de conservation</h3>
      <p>Vos coordonnées sont conservées 3 ans après votre dernier rendez-vous. Les factures sont conservées 10 ans, comme l'exige la loi luxembourgeoise.</p>
      <h3>Prestataires</h3>
      <p>Vercel (hébergement du site), Supabase (base de données, serveurs dans l'Union européenne), Stripe (paiement), Resend (envoi des e-mails).</p>
      <h3>Vos droits</h3>
      <p>Vous pouvez demander l'accès, la rectification ou l'effacement de vos données, ou vous opposer à leur traitement, en écrivant à {email}. Vous pouvez aussi saisir la Commission nationale pour la protection des données (CNPD, cnpd.public.lu).</p>
      <h3>Cookies</h3>
      <p>Ce site n'utilise pas de cookies publicitaires. La fréquentation est mesurée sans cookie et de façon anonyme (pages vues, pays et ville approximatifs, type d'appareil, site d'origine) avec Vercel Web Analytics et notre propre compteur ; l'adresse IP n'est pas conservée et les visiteurs ne sont pas identifiés. Seuls les cookies nécessaires au paiement (Stripe) sont utilisés.</p>
    </div></section>
  );
  return (
    <section className="section"><div className="narrow">
      <h1>Privacy policy</h1>
      <p>Data controller: {s?.business_name || "True Colors by Kat"}, {s?.owner_name || "Katerina"}{s?.address ? `, ${s.address}` : ""}. Contact: {email}.</p>
      <h3>Data we collect</h3>
      <p>When you book: first name, last name, email, phone, optional message, appointment date, and the result of your colour analysis (your season), added after the session. Payment is handled by Stripe: we never see your card number.</p>
      <h3>Why</h3>
      <p>To manage your appointment, send your confirmation and invoice (performance of a contract), and meet our accounting obligations (legal obligation).</p>
      <h3>How long</h3>
      <p>Your contact details are kept for 3 years after your last appointment. Invoices are kept for 10 years, as Luxembourg law requires.</p>
      <h3>Service providers</h3>
      <p>Vercel (website hosting), Supabase (database, servers in the European Union), Stripe (payments), Resend (sending emails).</p>
      <h3>Your rights</h3>
      <p>You can ask to access, correct or delete your data, or object to its use, by writing to {email}. You can also contact the Luxembourg data protection authority (CNPD, cnpd.public.lu).</p>
      <h3>Cookies</h3>
      <p>This site uses no advertising cookies. Visits are measured without cookies and anonymously (pages viewed, approximate country and city, device type, referring site) with Vercel Web Analytics and our own counter; IP addresses are not stored and visitors are not identified. Only cookies needed for payment (Stripe) are used.</p>
    </div></section>
  );
}
