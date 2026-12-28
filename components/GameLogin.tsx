"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const GAMES: Record<string, string> = {
  "last-sorter": "Last Sorter",
  "kang-parkir": "Kang Parkir Legend",
  "warung-madura": "Warung Madura 24 Jam",
  "awas-ketipu": "Awas Ketipu!",
  "penjaga-kos": "Penjaga Kos Berhantu",
  "bengkel-kenangan": "Bengkel Kenangan",
};
const ERRORS: Record<string, string> = {
  name_taken: "Nama itu sudah dipakai. Coba yang lain.",
  name_invalid: "Pakai 3 sampai 14 huruf atau angka. Spasi, titik, garis bawah dan strip boleh di tengah.",
  name_blocked: "Nama itu tidak bisa dipakai. Coba yang lain.",
  key_used: "Game ini sudah tersambung ke akun lain. Di game, buka Peringkat, tekan Keluar, lalu coba lagi.",
  bad_key: "Tautannya tidak lengkap. Kembali ke game dan tekan Masuk dengan Google lagi.",
  banned: "Akun ini diblokir dari peringkat.",
  google_only: "Masuknya harus lewat akun Google.",
};
const STORE = "game-link";

type Profile = { name: string; banned: boolean };
type Target = { key: string; game: string };
type View = "loading" | "signin" | "name" | "confirm" | "done" | "account" | "deleted" | "banned";

let client: SupabaseClient | null = null;
// Separate from the admin login: this session lives in this tab only and never in cookies.
function supabase() {
  client ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { flowType: "pkce", storage: window.sessionStorage, storageKey: "game-auth" } },
  );
  return client;
}

function readTarget(): Target | null {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const key = hash.get("k");
  if (key && /^[0-9a-f]{64}$/.test(key)) {
    const target = { key, game: hash.get("g") ?? "" };
    sessionStorage.setItem(STORE, JSON.stringify(target));
    return target;
  }
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? "null");
  } catch {
    return null;
  }
}

const primary =
  "w-full rounded-lg bg-white px-4 py-3 font-semibold text-ink transition-opacity hover:opacity-90 disabled:opacity-60";
const secondary =
  "w-full rounded-lg border border-line px-4 py-3 font-medium transition-colors hover:border-accent disabled:opacity-60";

export default function GameLogin() {
  const [view, setView] = useState<View>("loading");
  const [target, setTarget] = useState<Target | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);

  const fail = useCallback((message?: string) => {
    setError(ERRORS[message ?? ""] ?? "Ada gangguan. Cek internet, lalu coba lagi.");
  }, []);

  const load = useCallback(
    async (to: Target | null) => {
      const { data } = await supabase().auth.getSession();
      if (!data.session) return setView("signin");
      const res = await supabase().rpc("arcade_profile");
      if (res.error) {
        fail(res.error.message);
        return setView("signin");
      }
      const found = (res.data as Profile[])[0] ?? null;
      setProfile(found);
      if (!found) setView("name");
      else if (found.banned) setView("banned");
      else setView(to ? "confirm" : "account");
    },
    [fail],
  );

  useEffect(() => {
    const to = readTarget();
    const query = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTarget(to);
    if (query.get("error")) setError("Login Google dibatalkan atau gagal. Coba lagi.");
    load(to)
      .catch(() => {
        fail();
        setView("signin");
      })
      .finally(() => window.history.replaceState(null, "", "/masuk"));
  }, [load, fail]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      fail(e instanceof Error ? e.message : undefined);
    }
    setBusy(false);
  }

  const signIn = () =>
    run(async () => {
      const { error: e } = await supabase().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/masuk`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (e) throw e;
    });

  const link = async (to: Target) => {
    const { error: e } = await supabase().rpc("arcade_link", { p_key: to.key });
    if (e) throw new Error(e.message);
    sessionStorage.removeItem(STORE);
    setView("done");
  };

  const saveName = () =>
    run(async () => {
      const { data, error: e } = await supabase().rpc("arcade_register", { p_name: name });
      if (e) throw new Error(e.message);
      setProfile({ name: data as string, banned: false });
      setView(target ? "confirm" : "account");
    });

  const signOut = () =>
    run(async () => {
      await supabase().auth.signOut({ scope: "local" });
      setProfile(null);
      setAsking(false);
      setView("signin");
    });

  const remove = () =>
    run(async () => {
      const { error: e } = await supabase().rpc("arcade_delete_me");
      if (e) throw new Error(e.message);
      await supabase().auth.signOut({ scope: "local" });
      setProfile(null);
      setView("deleted");
    });

  const game = target ? (GAMES[target.game] ?? "game ini") : "";

  return (
    <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-7 sm:p-8">
      {view === "loading" && <p role="status">Memuat...</p>}

      {view === "signin" && (
        <>
          <h1 className="text-2xl font-bold">Masuk ke peringkat</h1>
          <p className="mt-2 text-[#b9bdcc]">
            {target
              ? `Supaya skormu di ${game} masuk papan peringkat.`
              : "Satu akun untuk semua game Filemon."}{" "}
            Yang tampil di peringkat cuma nama panggilanmu, bukan email.
          </p>
          <button className={`${primary} mt-6`} onClick={signIn} disabled={busy}>
            Masuk dengan Google
          </button>
        </>
      )}

      {view === "name" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveName();
          }}
        >
          <h1 className="text-2xl font-bold">Pilih nama panggilan</h1>
          <p className="mt-2 text-[#b9bdcc]">
            Nama ini tampil di semua game dan <strong className="text-white">tidak bisa diganti</strong>.
          </p>
          <label htmlFor="nick" className="mt-6 block font-medium">
            Nama panggilan
          </label>
          <input
            id="nick"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={3}
            maxLength={14}
            required
            autoFocus
            autoComplete="nickname"
            aria-describedby="nick-help"
            className="mt-2 w-full rounded-lg border border-[#4a5170] bg-ink px-4 py-3 text-lg outline-none focus:border-accent2"
          />
          <p id="nick-help" className="mt-2 text-sm text-[#b9bdcc]">
            3 sampai 14 huruf atau angka.
          </p>
          <button className={`${primary} mt-5`} disabled={busy}>
            Simpan nama
          </button>
        </form>
      )}

      {view === "confirm" && target && (
        <>
          <h1 className="text-2xl font-bold">Sambungkan {game}?</h1>
          <p className="mt-2 text-[#b9bdcc]">
            Skor dari game itu akan masuk peringkat atas nama{" "}
            <strong className="text-white">{profile?.name}</strong>. Pastikan kode ini sama dengan yang
            tampil di game:
          </p>
          <p className="mt-5 rounded-lg bg-ink py-4 text-center font-mono text-3xl font-bold tracking-[0.2em]">
            {target.key.slice(0, 4).toUpperCase()}
          </p>
          <button className={`${primary} mt-5`} onClick={() => run(() => link(target))} disabled={busy}>
            Sambungkan
          </button>
          <button className={`${secondary} mt-3`} onClick={signOut} disabled={busy}>
            Pakai akun lain
          </button>
        </>
      )}

      {view === "done" && (
        <>
          <h1 className="text-2xl font-bold">Berhasil, silakan kembali ke game</h1>
          <p className="mt-2 text-[#b9bdcc]">
            Kamu masuk sebagai <strong className="text-white">{profile?.name}</strong>. Skor yang tadi
            terkirim sendiri begitu game dibuka lagi. Halaman ini boleh ditutup.
          </p>
        </>
      )}

      {view === "account" && (
        <>
          <h1 className="text-2xl font-bold">Halo, {profile?.name}</h1>
          <p className="mt-2 text-[#b9bdcc]">
            Untuk menyambungkan game, buka game-nya lalu tekan Masuk dengan Google di sana.
          </p>
          {asking ? (
            <div className="mt-6 rounded-lg border border-red-400/50 p-4">
              <p>Nama, semua skor dan sambungan game akan dihapus permanen.</p>
              <button
                className="mt-4 w-full rounded-lg bg-red-300 px-4 py-3 font-semibold text-ink disabled:opacity-60"
                onClick={remove}
                disabled={busy}
              >
                Ya, hapus akun
              </button>
              <button className={`${secondary} mt-3`} onClick={() => setAsking(false)}>
                Batal
              </button>
            </div>
          ) : (
            <>
              <button className={`${secondary} mt-6`} onClick={signOut} disabled={busy}>
                Keluar dari halaman ini
              </button>
              <button
                className="mt-3 w-full py-3 text-red-300 underline underline-offset-4"
                onClick={() => setAsking(true)}
              >
                Hapus akun peringkat
              </button>
            </>
          )}
        </>
      )}

      {view === "deleted" && (
        <>
          <h1 className="text-2xl font-bold">Akun sudah dihapus</h1>
          <p className="mt-2 text-[#b9bdcc]">Nama dan semua skormu sudah hilang dari peringkat.</p>
        </>
      )}

      {view === "banned" && (
        <>
          <h1 className="text-2xl font-bold">Akun diblokir</h1>
          <p className="mt-2 text-[#b9bdcc]">
            Kalau menurutmu ini salah, kirim email ke filemonmatthew@gmail.com.
          </p>
        </>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-500/15 p-3 text-red-200">
          {error}
        </p>
      )}

      <p className="mt-7 border-t border-line pt-4 text-sm text-[#b9bdcc]">
        <Link href="/privasi" className="underline underline-offset-4 hover:text-white">
          Data apa yang disimpan
        </Link>
      </p>
    </div>
  );
}
