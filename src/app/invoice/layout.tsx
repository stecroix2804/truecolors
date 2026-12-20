import "../globals.css";
import { serif, sans } from "../fonts";

export const metadata = { title: "Facture / Invoice · True Colors by Kat", robots: { index: false } };

export default function InvoiceLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
