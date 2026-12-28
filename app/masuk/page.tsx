import type { Metadata } from "next";
import GameLogin from "@/components/GameLogin";

export const metadata: Metadata = {
  title: "Masuk ke peringkat | Filemon Games",
  description: "Hubungkan akun Google ke papan peringkat game Filemon.",
  robots: { index: false },
};

export default function MasukPage() {
  return (
    <main lang="id" className="flex min-h-screen items-center justify-center px-5 py-16">
      <GameLogin />
    </main>
  );
}
