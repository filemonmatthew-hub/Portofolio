"use client";

import { useMemo, useOptimistic, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Eye, EyeOff, ExternalLink, MousePointerClick, Pencil, Search, Trash2 } from "lucide-react";
import { deleteProject, setPublished } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";

export type AdminProject = {
  id: string; slug: string; title: string; tagline: string; category: string; status: string;
  published: boolean; img: string | null; views: number; clicks: number; missing: string[];
};

export default function AdminProjects({ projects }: { projects: AdminProject[] }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [state, setState] = useState<"all" | "live" | "hidden">("all");
  const [sort, setSort] = useState<"site" | "views">("site");
  const [target, setTarget] = useState<AdminProject | null>(null);
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, flip] = useOptimistic(projects, (list, id: string) =>
    list.map((p) => (p.id === id ? { ...p, published: !p.published } : p)),
  );
  const cats = useMemo(() => ["All", ...new Set(projects.map((p) => p.category))], [projects]);

  const q = query.trim().toLowerCase();
  const shown = items
    .filter((p) => (cat === "All" || p.category === cat) && (state === "all" || p.published === (state === "live")) && (!q || `${p.title} ${p.tagline} ${p.category}`.toLowerCase().includes(q)))
    .sort((a, b) => (sort === "views" ? b.views - a.views : 0));
  const live = items.filter((p) => p.published).length;

  function toggle(p: AdminProject) {
    setError("");
    startTransition(async () => {
      flip(p.id);
      const message = await setPublished(p.id, !p.published);
      if (message) setError(message);
    });
  }

  const chip = (on: boolean) =>
    `min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-accent bg-accent text-white" : "border-line bg-panel text-white/75 hover:border-accent/60 hover:text-white"}`;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([["all", `All ${items.length}`], ["live", `On the site ${live}`], ["hidden", `Hidden ${items.length - live}`]] as const).map(([k, label]) => (
          <button key={k} aria-pressed={state === k} onClick={() => setState(k)} className={chip(state === k)}>{label}</button>
        ))}
        <label className="relative ml-auto block w-full sm:w-64">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects" className="input min-h-11 !pl-10" />
        </label>
      </div>
      <div className="mb-7 flex flex-wrap items-center gap-3">
        <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className="input min-h-11 !w-auto">
          {cats.map((c) => <option key={c} value={c}>{c === "All" ? "Every category" : c}</option>)}
        </select>
        <select aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value as "site" | "views")} className="input min-h-11 !w-auto">
          <option value="site">Same order as the site</option>
          <option value="views">Most opened first</option>
        </select>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">{error}</p>}

      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((p) => (
          <li key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition duration-300 hover:border-accent hover:shadow-[0_24px_60px_-24px_rgba(139,92,246,.7)]">
            <Link href={`/admin/${p.id}`} aria-label={`Edit ${p.title}`} className="relative block aspect-[3/2] overflow-hidden bg-gradient-to-br from-accent/40 to-accent2/25">
              {p.img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.img} alt="" loading="lazy" className={`h-full w-full object-cover object-top transition duration-500 group-hover:scale-105 ${p.published ? "" : "opacity-40 grayscale"}`} />
              )}
              <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold">{p.category}</span>
              {p.status !== "Completed" && <span className="absolute right-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold">{p.status}</span>}
            </Link>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="font-display text-lg font-extrabold leading-snug tracking-tight">{p.title}</h2>
              <p className="mt-3 flex gap-5 text-sm text-white/65">
                <span className="inline-flex items-center gap-2"><Eye className="h-4 w-4 text-accent2" />{p.views} opened</span>
                <span className="inline-flex items-center gap-2"><MousePointerClick className="h-4 w-4 text-accent2" />{p.clicks} clicks</span>
              </p>
              {p.missing.length > 0 && <p className="mt-3 text-sm text-amber-300">Missing: {p.missing.join(", ")}</p>}
              <div className="mt-auto flex items-center gap-1 pt-5">
                <button role="switch" aria-checked={p.published} onClick={() => toggle(p)} className="mr-auto inline-flex min-h-11 items-center gap-3 text-sm font-medium">
                  <span className={`relative h-6 w-11 rounded-full transition-colors ${p.published ? "bg-gradient-to-r from-accent to-accent2" : "bg-white/15"}`}>
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${p.published ? "left-6" : "left-1"}`} />
                  </span>
                  {p.published ? "On the site" : <span className="text-white/60">Hidden</span>}
                </button>
                {p.published ? (
                  <a href={`/projects/${p.slug}`} target="_blank" aria-label={`View ${p.title}`} className="grid h-11 w-11 place-items-center rounded-xl text-white/65 hover:bg-white/5 hover:text-white"><ExternalLink className="h-[18px] w-[18px]" /></a>
                ) : <EyeOff aria-hidden className="mx-3 h-[18px] w-[18px] text-white/30" />}
                <Link href={`/admin/${p.id}`} aria-label={`Edit ${p.title}`} className="grid h-11 w-11 place-items-center rounded-xl text-white/65 hover:bg-white/5 hover:text-white"><Pencil className="h-[18px] w-[18px]" /></Link>
                <button aria-label={`Delete ${p.title}`} onClick={() => { setTarget(p); dialog.current?.showModal(); }} className="grid h-11 w-11 place-items-center rounded-xl text-white/65 hover:bg-red-500/10 hover:text-red-300"><Trash2 className="h-[18px] w-[18px]" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line p-12 text-center text-white/65">
          {projects.length ? "No projects match these filters." : "No projects yet. Add your first one with New project."}
        </p>
      )}

      <dialog ref={dialog} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl border border-white/15 bg-panel p-7 text-[#e8eaf2] backdrop:bg-ink/80 backdrop:backdrop-blur-sm">
        <h2 className="font-display text-xl font-extrabold">Delete {target?.title}?</h2>
        <p className="mt-3 text-white/70">This removes the project for good. To take it off the site and keep the text, switch it to Hidden instead.</p>
        <form action={deleteProject} className="mt-6 flex flex-wrap gap-3">
          <input type="hidden" name="id" value={target?.id ?? ""} />
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-12 flex-1 rounded-2xl border border-white/20 px-5 font-medium hover:border-accent">Keep it</button>
          <SubmitButton busy="Deleting..." className="flex-1 !bg-red-400 !bg-none">Delete</SubmitButton>
        </form>
      </dialog>
    </>
  );
}
