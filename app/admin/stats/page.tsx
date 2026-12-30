import VisitorChart from "@/components/VisitorChart";
import AdminShell from "@/components/AdminShell";
import { createClient } from "@/lib/supabase-server";
import { getAllProjectsForAdmin } from "@/lib/projects";

const TZ = "Asia/Jakarta";
const LABELS: Record<string, string> = {
  live_demo: "Live demo",
  source_code: "Source code",
  email_nav: "Email (top bar)",
  email_footer: "Write in Gmail (contact)",
  copy_email: "Copy email",
  github_hero: "GitHub (top)",
  github_footer: "GitHub (contact)",
  linkedin_hero: "LinkedIn (top)",
  linkedin_footer: "LinkedIn (contact)",
  hire_me: "Hire me (top bar)",
  try_demo: "Tried a mini demo",
  play_here: "Played inside the window",
  play_full: "Play full screen",
  android_app: "Android app",
  windows_app: "Windows download",
};

type Ev = { type: string; slug: string | null; label: string | null; created_at: string };

const dayKey = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD

function Bars({ rows }: { rows: { name: string; n: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (rows.length === 0) return <p className="text-sm text-muted">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{r.name}</span>
            <span className="font-semibold text-accent2">{r.n}</span>
          </div>
          <div className="h-2 rounded-full bg-[#1B2030]">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-accent to-accent2"
              style={{ width: `${(r.n / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function StatsPage() {
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const [{ data, error }, projects] = await Promise.all([
    supabase
      .from("events")
      .select("type,slug,label,created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(20000),
    getAllProjectsForAdmin(),
  ]);
  const events = (data ?? []) as Ev[];
  const titleOf = (slug: string) => projects.find((p) => p.slug === slug)?.title ?? slug;

  const days: string[] = [];
  for (let i = 29; i >= 0; i--) days.push(dayKey(new Date(Date.now() - i * 86400000)));

  const perDay = new Map<string, number>();
  events.filter((e) => e.type === "visit").forEach((e) => perDay.set(dayKey(e.created_at), (perDay.get(dayKey(e.created_at)) ?? 0) + 1));
  const visitors = days.map((day) => ({ day, n: perDay.get(day) ?? 0 }));
  const lastDays = (from: number, to = 30) => visitors.slice(from, to).reduce((a, d) => a + d.n, 0);
  const visits7 = lastDays(23);
  const before7 = lastDays(16, 23);

  const views = events.filter((e) => e.type === "project_view");
  const clicks = events.filter((e) => e.type === "click");

  const count = (list: Ev[], key: (e: Ev) => string | null) => {
    const m = new Map<string, number>();
    list.forEach((e) => {
      const k = key(e);
      if (k) m.set(k, (m.get(k) ?? 0) + 1);
    });
    return [...m.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
  };

  const topViews = count(views, (e) => e.slug).map((r) => ({ name: titleOf(r.name), n: r.n })).slice(0, 10);
  const demoClicks = count(
    clicks.filter((e) => e.slug),
    (e) => (e.slug ? `${titleOf(e.slug)}, ${LABELS[e.label ?? ""] ?? e.label}` : null),
  ).slice(0, 10);
  const buttons = count(clicks, (e) => e.label).map((r) => ({ name: LABELS[r.name] ?? r.name, n: r.n }));

  const tiles = [
    { n: visitors[29].n, label: "visitors today" },
    { n: visits7, label: "visitors in 7 days", note: before7 ? `${visits7 >= before7 ? "+" : ""}${visits7 - before7} from the week before` : undefined },
    { n: views.length, label: "projects opened in 30 days" },
    { n: clicks.length, label: "button clicks in 30 days" },
  ];
  const panel = "rounded-2xl border border-line bg-panel/80 p-5 sm:p-7";
  const heading = "mb-5 font-display text-xl font-extrabold tracking-tight";

  return (
    <AdminShell active="stats" title="Statistics" subtitle="A visitor is counted once per browser per day, in Jakarta time.">
      {error && (
        <p className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">
          Could not read the statistics: {error.message}
        </p>
      )}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-panel/80 p-5">
            <p className="text-gradient inline-block font-display text-4xl font-extrabold tabular-nums">{t.n}</p>
            <p className="mt-1 text-[15px] text-white/70">{t.label}</p>
            {t.note && <p className="mt-1 text-sm text-white/50">{t.note}</p>}
          </div>
        ))}
      </div>
      <VisitorChart data={visitors} />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className={panel}><h2 className={heading}>Most opened projects</h2><Bars rows={topViews} /></section>
        <section className={panel}><h2 className={heading}>What people click inside projects</h2><Bars rows={demoClicks} /></section>
        <section className={`${panel} lg:col-span-2`}><h2 className={heading}>All buttons</h2><Bars rows={buttons} /></section>
      </div>
      <p className="mt-8 max-w-3xl text-[15px] text-white/60">
        To leave out your own visits, open{" "}
        <a href="/?notrack=1" target="_blank" className="text-accent2 underline underline-offset-4">your site with this link</a>{" "}
        once in each browser you use. No names, IP addresses or cookies are stored.
      </p>
    </AdminShell>
  );
}
