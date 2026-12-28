import type { Metadata } from "next";
import "./globals.css";
import SoundToggle from "@/components/SoundToggle";
import VisitStats from "@/components/VisitStats";

export const metadata: Metadata = {
  title: "Filemon Matthew | Computer Science Student & Developer",
  description:
    "Portfolio of Filemon Matthew, a Computer Science student at BINUS @Bandung building AI, IoT and mobile projects that create real value for communities.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
        <SoundToggle />
        <VisitStats />
      </body>
    </html>
  );
}
