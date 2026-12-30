"use client";

import { useEffect, useState } from "react";
import { saveProject } from "@/app/admin/actions";
import ImageUpload from "./ImageUpload";
import SubmitButton from "./SubmitButton";
import type { Project } from "@/lib/types";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-white/55">{hint}</span>}
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border border-line bg-panel/80 p-5 sm:p-7">
      <h2 className="font-display text-xl font-extrabold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function ProjectForm({ project, categories = [] }: { project?: Project; categories?: string[] }) {
  const [v, setV] = useState({
    title: project?.title ?? "", slug: project?.slug ?? "", tagline: project?.tagline ?? "",
    category: project?.category ?? "Web", status: project?.status ?? "Completed",
    tech: project?.tech.join(", ") ?? "", image: project?.image_url ?? "", published: project?.published ?? true,
  });
  const [dirty, setDirty] = useState(false);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV((o) => ({ ...o, [k]: e.target.value }));
  const slug = slugify(v.slug || v.title);
  const statuses = ["Completed", "In progress", "Prototype"];
  if (!statuses.includes(v.status)) statuses.push(v.status);

  // Ask before closing the tab with unsaved text.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <form action={saveProject} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)} className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="space-y-6">
        <Section title="Text">
          <Field label="Title"><input name="title" required value={v.title} onChange={set("title")} className="input min-h-12" /></Field>
          <Field label="Tagline" hint={`One sentence for the card. ${v.tagline.length} characters${v.tagline.length > 120 ? ", a bit long" : ""}.`}>
            <input name="tagline" value={v.tagline} onChange={set("tagline")} className="input min-h-12" />
          </Field>
          <Field label="Description" hint="Leave an empty line between paragraphs. The first one shows right away, the rest opens with Read more. For a button, put [Button text](https://...) on its own line.">
            <textarea name="description" rows={12} defaultValue={project?.description} className="input leading-relaxed" />
          </Field>
        </Section>

        <Section title="Cover image">
          <ImageUpload defaultValue={project?.image_url} onChange={(image) => { setV((o) => ({ ...o, image })); setDirty(true); }} />
        </Section>

        <Section title="Links">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Live demo"><input name="demo_url" type="url" placeholder="https://" defaultValue={project?.demo_url ?? ""} className="input min-h-12" /></Field>
            <Field label="Source code"><input name="repo_url" type="url" placeholder="https://github.com/..." defaultValue={project?.repo_url ?? ""} className="input min-h-12" /></Field>
          </div>
        </Section>

        <Section title="Details">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Category">
              <input name="category" list="categories" value={v.category} onChange={set("category")} className="input min-h-12" />
              <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field label="Status">
              <select name="status" value={v.status} onChange={set("status")} className="input min-h-12">{statuses.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field label="Year"><input name="year" type="number" defaultValue={project ? (project.year ?? "") : new Date().getFullYear()} className="input min-h-12" /></Field>
          </div>
          <Field label="Tech stack" hint="Separate with commas. Visitors can filter by these."><input name="tech" value={v.tech} onChange={set("tech")} className="input min-h-12" /></Field>
          <Field label="Tags" hint="Separate with commas."><input name="tags" defaultValue={project?.tags.join(", ")} className="input min-h-12" /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Address on the site" hint={slug ? `/projects/${slug}` : "Made from the title."}><input name="slug" value={v.slug} onChange={set("slug")} placeholder={slugify(v.title)} className="input min-h-12" /></Field>
            <Field label="Position" hint="Lower numbers come first inside a category."><input name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} className="input min-h-12" /></Field>
          </div>
          {project && v.slug !== project.slug && <p className="text-sm text-amber-300">Changing the address breaks links to this project that you already shared.</p>}
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="featured" defaultChecked={project?.featured ?? false} className="h-5 w-5 accent-[#8b5cf6]" />Featured</label>
        </Section>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-8">
        <div>
          <p className="mb-3 text-sm text-white/60">How the card will look</p>
          <div className="overflow-hidden rounded-[1.4rem] border border-line bg-panel">
            <div className="aspect-[3/2] bg-gradient-to-br from-accent/40 to-accent2/25">
              {v.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.image} alt="" className="h-full w-full object-cover object-top" />
              )}
            </div>
            <div className="p-5">
              <p className="font-display text-lg font-extrabold leading-snug tracking-tight">{v.title || "Project title"}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">{v.tagline || "The tagline goes here."}</p>
              <p className="mt-4 flex justify-between gap-3 text-sm text-white/55">
                <span>{v.tech.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3).join(", ")}</span>
                <span className="shrink-0 text-violet-300">{v.status === "Completed" ? v.category : v.status}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="sticky bottom-4 rounded-2xl border border-line bg-panel p-5 shadow-[0_20px_50px_-10px_rgba(0,0,0,.8)] lg:static">
          <label className="mb-4 flex min-h-11 items-center gap-3 font-medium">
            <input type="checkbox" name="published" checked={v.published} onChange={(e) => setV((o) => ({ ...o, published: e.target.checked }))} className="h-5 w-5 accent-[#8b5cf6]" />
            Show on the site
          </label>
          <SubmitButton busy="Saving..." className="w-full">{project ? "Save changes" : "Add project"}</SubmitButton>
          {dirty && <p className="mt-3 text-center text-sm text-amber-300">You have unsaved changes</p>}
        </div>
      </aside>
    </form>
  );
}
