import type { Metadata } from "next";
import { Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import SoundToggle from "@/components/SoundToggle";
import VisitStats from "@/components/VisitStats";

const display = Sora({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-sora" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-dmsans" });

export const metadata: Metadata = {
  title: "Filemon Matthew | Computer Science Student & Developer",
  description:
    "Portfolio of Filemon Matthew, a Computer Science student at BINUS @Bandung building AI, IoT, mobile and game projects that create real value for communities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
        <SoundToggle />
        <VisitStats />
      </body>
    </html>
  );
}
