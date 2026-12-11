import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "VANZ — Your Game, Your Legend",
  description: "Marketplace katalog akun Free Fire, Mobile Legends, dan PUBG Mobile.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
