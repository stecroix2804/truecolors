import "../globals.css";
import { serif, sans } from "../fonts";

export const metadata = {
  title: "Katerina's area · True Colors",
  robots: { index: false, follow: false },
  icons: { icon: "/icon-192.png", apple: "/icon-180.png" },
  // Only the admin pages link this file: the public site offers no "install app" prompt.
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "True Colors", statusBarStyle: "default" as const },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
