import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { deleteProject, logout } from "./actions";
import { getAllProjectsForAdmin } from "@/lib/projects";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const projects = await getAllProjectsForAdmin();

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Your projects</h1>
          <Link href="/" className="text-sm text-muted hover:text-white">
            ← View site
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/new"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-accent to-accent2 px-4 py-2 text-sm font-medium text-ink"
          >
            <Plus className="h-4 w-4" /> New project
          </Link>
          <form action={logout}>
            <button className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:text-white">
              Sign out
            </button>
          </form>
        </div>
      </div>

      {saved && <p className="mt-6 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-300">Project saved.</p>}
      {deleted && <p className="mt-6 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">Project deleted.</p>}

      <ul className="mt-8 space-y-3">
        {projects.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-panel p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">
                {p.title}{" "}
                {!p.published && (
                  <span className="ml-2 rounded bg-white/10 px-2 py-0.5 text-xs text-muted">Draft</span>
                )}
              </p>
              <p className="truncate text-sm text-muted">{p.category} · {p.status}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link href={`/admin/${p.id}`} className="rounded-lg border border-line p-2 hover:border-accent" aria-label="Edit">
                <Pencil className="h-4 w-4" />
              </Link>
              <form action={deleteProject}>
                <input type="hidden" name="id" value={p.id} />
                <button className="rounded-lg border border-line p-2 text-red-400 hover:border-red-400" aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </div>
          </li>
        ))}
        {projects.length === 0 && (
          <li className="rounded-xl border border-dashed border-line p-10 text-center text-muted">
            No projects in the database yet. Click &quot;New project&quot; to add your first one.
            Until then the site shows the sample projects.
          </li>
        )}
      </ul>
    </main>
  );
}
