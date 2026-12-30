import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/ProjectForm";
import AdminShell from "@/components/AdminShell";
import { getAllProjectsForAdmin, getProjectById } from "@/lib/projects";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const project = await getProjectById(id);
  if (!project) notFound();
  const categories = [...new Set((await getAllProjectsForAdmin()).map((p) => p.category))];

  return (
    <AdminShell
      active="projects"
      title={project.title}
      subtitle={project.published ? "On the site" : "Hidden from the site"}
      actions={
        <Link href="/admin" className="inline-flex items-center gap-2 min-h-11 text-white/65 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
      }
    >
      {error && (
        <p className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">{error}</p>
      )}
      <ProjectForm project={project} categories={categories} />
    </AdminShell>
  );
}
