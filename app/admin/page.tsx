import Link from "next/link";
import { Plus, Pencil, CheckCircle2, FileEdit, Layers } from "lucide-react";
import { deleteProject } from "./actions";
import { getAllProjectsForAdmin } from "@/lib/projects";
import { sortByCategorySize } from "@/lib/sort";
import AdminShell from "@/components/AdminShell";
import DeleteButton from "@/components/DeleteButton";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const projects = sortByCategorySize(await getAllProjectsForAdmin());
  const published = projects.filter((p) => p.published).length;
  const drafts = projects.length - published;

  const tiles = [
    { icon: Layers, n: projects.length, label: "Total projects" },
    { icon: CheckCircle2, n: published, label: "Published" },
    { icon: FileEdit, n: drafts, label: "Drafts" },
  ];

  return (
    <AdminShell
      active="projects"
      title="Your projects"
      subtitle="Add, edit or hide the projects shown on your portfolio."
      actions={
        <Link
          href="/admin/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent2 px-5 py-2.5 font-semibold text-ink transition-transform hover:scale-105"
        >
          <Plus className="h-4 w-4" /> New project
        </Link>
      }
    >
      {saved && (
        <p className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
          Project saved. The live site updates within a minute.
        </p>
      )}
      {deleted && (
        <p className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">
          Project deleted.
        </p>
      )}

      <div className="mb-8 grid grid-cols-3 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur sm:p-5">
            <t.icon className="h-5 w-5 text-accent" />
            <p className="mt-3 font-display text-3xl font-extrabold">{t.n}</p>
            <p className="text-sm text-muted">{t.label}</p>
          </div>
        ))}
      </div>

      <ul className="space-y-3">
        {projects.map((p) => (
          <li
            key={p.id}
            className="flex items-center gap-4 rounded-2xl border border-line bg-panel/80 p-3 pr-4 backdrop-blur transition-colors hover:border-accent/50"
          >
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-accent/40 to-accent2/30">
              {p.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.title}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-accent/20 px-2.5 py-1 text-accent">{p.category}</span>
                <span className="rounded-full border border-line px-2.5 py-1 text-muted">{p.status}</span>
                {!p.published && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-300">Draft</span>
                )}
                {p.featured && (
                  <span className="rounded-full bg-accent2/15 px-2.5 py-1 text-accent2">Featured</span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={`/admin/${p.id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-line px-3.5 py-2.5 text-sm transition-colors hover:border-accent"
              >
                <Pencil className="h-4 w-4" />
                <span className="hidden sm:inline">Edit</span>
              </Link>
              <form action={deleteProject}>
                <input type="hidden" name="id" value={p.id} />
                <DeleteButton title={p.title} />
              </form>
            </div>
          </li>
        ))}
        {projects.length === 0 && (
          <li className="rounded-2xl border border-dashed border-line p-12 text-center text-muted">
            No projects in the database yet. Click &quot;New project&quot; to add your first one.
          </li>
        )}
      </ul>
    </AdminShell>
  );
}
