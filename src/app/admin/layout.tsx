import "../globals.css";
import { serif, sans } from "../fonts";

export const metadata = {
  title: "Espace Katerina · True Colors",
  robots: { index: false, follow: false },
  icons: { icon: "/icon-192.png", apple: "/icon-180.png" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "True Colors", statusBarStyle: "default" as const },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
