import Link from "next/link";
import { login } from "../actions";
import { supabaseConfigured } from "@/lib/supabase-server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-panel p-8">
        <h1 className="text-2xl font-bold">Admin login</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage your projects.</p>

        {!supabaseConfigured ? (
          <p className="mt-6 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            Supabase is not connected yet. Add the values from <code>.env.example</code> to
            your environment, then reload.
          </p>
        ) : (
          <form action={login} className="mt-6 space-y-4">
            <input name="email" type="email" required placeholder="Email" className="input" />
            <input name="password" type="password" required placeholder="Password" className="input" />
            {error && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                {error === "1" ? "Wrong email or password." : error}
              </p>
            )}
            <button className="w-full rounded-lg bg-gradient-to-r from-accent to-accent2 py-2.5 font-medium text-ink">
              Sign in
            </button>
          </form>
        )}
        {supabaseConfigured && (
          <p className="mt-4 break-all text-center font-mono text-[11px] text-muted">
            Connected to: {new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).host}
          </p>
        )}
        <Link href="/" className="mt-6 block text-center text-sm text-muted hover:text-white">
          ← Back to site
        </Link>
      </div>
    </main>
  );
}
