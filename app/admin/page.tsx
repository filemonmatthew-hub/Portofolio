import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllProjectsForAdmin } from "@/lib/projects";
import { createClient } from "@/lib/supabase-server";
import { sortByCategorySize } from "@/lib/sort";
import { cover } from "@/lib/showcase";
import AdminShell from "@/components/AdminShell";
import AdminProjects from "@/components/AdminProjects";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const [all, { data }] = await Promise.all([
    getAllProjectsForAdmin(),
    supabase.from("events").select("type,slug").gte("created_at", since).not("slug", "is", null).order("created_at", { ascending: false }).limit(20000),
  ]);
  const views = new Map<string, number>();
  const clicks = new Map<string, number>();
  for (const e of (data ?? []) as { type: string; slug: string }[]) {
    const m = e.type === "project_view" ? views : e.type === "click" ? clicks : null;
    m?.set(e.slug, (m.get(e.slug) ?? 0) + 1);
  }
  const projects = sortByCategorySize(all).map((p) => ({
    id: p.id, slug: p.slug, title: p.title, tagline: p.tagline, category: p.category, status: p.status,
    published: p.published, img: cover(p.image_url, 640),
    views: views.get(p.slug) ?? 0, clicks: clicks.get(p.slug) ?? 0,
    missing: [!p.image_url && "cover image", !p.tagline && "tagline", !p.description && "description", !p.demo_url && !p.repo_url && "links"].filter((x): x is string => Boolean(x)),
  }));

  return (
    <AdminShell
      active="projects"
      title="Your projects"
      subtitle="Opened and click counts cover the last 30 days."
      actions={
        <Link href="/admin/new" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent2 px-6 font-semibold text-ink transition hover:shadow-[0_12px_40px_-10px_rgba(34,211,238,.6)]">
          <Plus className="h-4 w-4" /> New project
        </Link>
      }
    >
      {(saved || deleted) && (
        <p role="status" className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
          {saved ? "Saved. The site shows it within a minute." : "Project deleted."}
        </p>
      )}
      <AdminProjects projects={projects} />
    </AdminShell>
  );
}
