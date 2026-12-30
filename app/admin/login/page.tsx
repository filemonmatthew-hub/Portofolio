import { login } from "../actions";
import SubmitButton from "@/components/SubmitButton";
import { supabaseConfigured } from "@/lib/supabase-server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-[120px]" />
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/15 bg-panel/85 p-8 shadow-[0_40px_90px_-30px_rgba(139,92,246,0.5)] backdrop-blur-xl">
        <p className="font-display text-lg font-extrabold">
          <span className="text-gradient">Filemon</span> Admin
        </p>
        <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage your portfolio.</p>

        {!supabaseConfigured ? (
          <p className="mt-6 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            Supabase is not connected yet. Add the values from <code>.env.example</code> to
            your environment, then reload.
          </p>
        ) : (
          <form action={login} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Email
              <input name="email" type="email" required autoComplete="username" className="input mt-1.5 min-h-12 !text-base" />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input name="password" type="password" required autoComplete="current-password" className="input mt-1.5 min-h-12 !text-base" />
            </label>
            {error && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                {error === "1" ? "Wrong email or password." : error}
              </p>
            )}
            <SubmitButton busy="Signing in..." className="w-full">Sign in</SubmitButton>
          </form>
        )}
        {supabaseConfigured && (
          <p className="mt-4 break-all text-center text-xs text-muted">
            Connected to: {new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).host}
          </p>
        )}
        <a href="/" className="mt-6 block text-center text-sm text-white/65 hover:text-white">
          Back to the site
        </a>
      </div>
    </main>
  );
}
