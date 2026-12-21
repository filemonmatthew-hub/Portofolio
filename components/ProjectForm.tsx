import { saveProject } from "@/app/admin/actions";
import type { Project } from "@/lib/types";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export default function ProjectForm({ project }: { project?: Project }) {
  return (
    <form action={saveProject} className="space-y-5">
      {project && <input type="hidden" name="id" value={project.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Title">
          <input name="title" required defaultValue={project?.title} className="input" />
        </Field>
        <Field label="URL slug" hint="Leave empty to generate from the title.">
          <input name="slug" defaultValue={project?.slug} className="input" />
        </Field>
      </div>

      <Field label="Tagline" hint="One sentence shown on the project card.">
        <input name="tagline" defaultValue={project?.tagline} className="input" />
      </Field>

      <Field label="Description" hint="Shown on the project page. Line breaks are kept.">
        <textarea name="description" rows={7} defaultValue={project?.description} className="input" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Category" hint="Used for the filter buttons, e.g. Web, IoT, Mobile.">
          <input name="category" defaultValue={project?.category ?? "Web"} className="input" />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={project?.status ?? "Completed"} className="input">
            <option>Completed</option>
            <option>In progress</option>
            <option>Prototype</option>
          </select>
        </Field>
        <Field label="Year">
          <input name="year" type="number" defaultValue={project?.year ?? new Date().getFullYear()} className="input" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tech stack" hint="Comma separated, e.g. Next.js, Supabase, PyTorch">
          <input name="tech" defaultValue={project?.tech.join(", ")} className="input" />
        </Field>
        <Field label="Tags" hint="Comma separated, e.g. Education, AI">
          <input name="tags" defaultValue={project?.tags.join(", ")} className="input" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Cover image URL">
          <input name="image_url" type="url" defaultValue={project?.image_url ?? ""} className="input" />
        </Field>
        <Field label="Live demo URL">
          <input name="demo_url" type="url" defaultValue={project?.demo_url ?? ""} className="input" />
        </Field>
        <Field label="GitHub repo URL">
          <input name="repo_url" type="url" defaultValue={project?.repo_url ?? ""} className="input" />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <Field label="Sort order" hint="Lower numbers appear first.">
          <input name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} className="input w-28" />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={project?.featured ?? false} /> Featured
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={project?.published ?? true} /> Published
        </label>
      </div>

      <button className="rounded-lg bg-gradient-to-r from-accent to-accent2 px-6 py-2.5 font-medium text-ink">
        {project ? "Save changes" : "Add project"}
      </button>
    </form>
  );
}
