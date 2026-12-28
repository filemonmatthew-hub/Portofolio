import { Eye, MousePointerClick, Users, FolderOpen } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { createClient } from "@/lib/supabase-server";
import { getAllProjectsForAdmin } from "@/lib/projects";

const TZ = "Asia/Jakarta";
const LABELS: Record<string, string> = {
  live_demo: "Live demo",
  source_code: "Source code",
  email_nav: "Email (top bar)",
  email_footer: "Email (contact)",
  copy_email: "Copy email",
  github_hero: "GitHub (top)",
  github_footer: "GitHub (contact)",
  linkedin_hero: "LinkedIn (top)",
  linkedin_footer: "LinkedIn (contact)",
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

  const today = dayKey(new Date());
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) days.push(dayKey(new Date(Date.now() - i * 86400000)));

  const visits = events.filter((e) => e.type === "visit");
  const perDay = new Map<string, number>();
  visits.forEach((e) => perDay.set(dayKey(e.created_at), (perDay.get(dayKey(e.created_at)) ?? 0) + 1));
  const last7 = new Set(days.slice(-7));
  const visits7 = visits.filter((e) => last7.has(dayKey(e.created_at))).length;
  const visitsToday = perDay.get(today) ?? 0;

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
    clicks.filter((e) => e.label === "live_demo" || e.label === "source_code"),
    (e) => (e.slug ? `${titleOf(e.slug)} · ${LABELS[e.label ?? ""] ?? e.label}` : null),
  ).slice(0, 10);
  const buttons = count(clicks, (e) => e.label).map((r) => ({ name: LABELS[r.name] ?? r.name, n: r.n }));

  const maxDay = Math.max(1, ...days.map((d) => perDay.get(d) ?? 0));

  const tiles = [
    { icon: Users, n: visitsToday, label: "Visitors today" },
    { icon: Eye, n: visits7, label: "Visitors, last 7 days" },
    { icon: FolderOpen, n: views.length, label: "Project page views, 30 days" },
    { icon: MousePointerClick, n: clicks.length, label: "Button clicks, 30 days" },
  ];

  return (
    <AdminShell
      active="stats"
      title="Statistics"
      subtitle="Last 30 days. A visitor is counted once per browser per day, in Jakarta time."
    >
      {error && (
        <p className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">
          Could not read the statistics: {error.message}
        </p>
      )}

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur">
            <t.icon className="h-5 w-5 text-accent" />
            <p className="mt-3 font-display text-3xl font-extrabold">{t.n}</p>
            <p className="text-sm text-muted">{t.label}</p>
          </div>
        ))}
      </div>

      <section className="mb-8 rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur sm:p-6">
        <h2 className="mb-5 font-display text-sm font-extrabold uppercase tracking-wider text-accent2">
          Visitors per day (last 14 days)
        </h2>
        <div className="flex h-44 items-end gap-1.5 sm:gap-2">
          {days.map((d) => {
            const n = perDay.get(d) ?? 0;
            return (
              <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs text-white/70">{n}</span>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-accent to-accent2"
                  style={{ height: `${Math.max(3, (n / maxDay) * 100)}%`, opacity: n ? 1 : 0.25 }}
                />
                <span className="text-[10px] text-muted">{d.slice(8)}/{d.slice(5, 7)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur sm:p-6">
          <h2 className="mb-5 font-display text-sm font-extrabold uppercase tracking-wider text-accent2">
            Most opened projects
          </h2>
          <Bars rows={topViews} />
        </section>
        <section className="rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur sm:p-6">
          <h2 className="mb-5 font-display text-sm font-extrabold uppercase tracking-wider text-accent2">
            Live demo and source code clicks
          </h2>
          <Bars rows={demoClicks} />
        </section>
        <section className="rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur sm:p-6 lg:col-span-2">
          <h2 className="mb-5 font-display text-sm font-extrabold uppercase tracking-wider text-accent2">
            All button clicks
          </h2>
          <Bars rows={buttons} />
        </section>
      </div>

      <p className="mt-8 text-sm text-muted">
        Your own visits are counted too. To skip them, open your site once in each browser with{" "}
        <code className="rounded bg-white/10 px-1.5 py-0.5">?notrack=1</code> at the end of the address.
        No names, IP addresses or cookies are stored.
      </p>
    </AdminShell>
  );
}
