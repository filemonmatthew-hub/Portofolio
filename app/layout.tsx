import type { Metadata } from "next";
import { Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import Tracker from "@/components/Tracker";
import SoundToggle from "@/components/SoundToggle";
import { SITE_URL } from "@/lib/site";

const display = Sora({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-sora" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-dmsans" });

const title = "Filemon Matthew | Computer Science Student & Developer";
const description =
  "Portfolio of Filemon Matthew, a Computer Science student at BINUS @Bandung building AI, IoT, mobile and game projects that create real value for communities.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { type: "website", siteName: "Filemon Matthew", title, description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
        <SoundToggle />
        <Tracker />
      </body>
    </html>
  );
}
