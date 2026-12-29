import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = {
  title: "PocketVault · Η συλλογή μου",
  description: "Προσωπικό χαρτοφυλάκιο παιχνιδιών και συλλεκτικών.",
  icons: { icon: "/favicon.svg" },
  robots: { index: false, follow: false },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <body>{children}</body>
    </html>
  );
}
