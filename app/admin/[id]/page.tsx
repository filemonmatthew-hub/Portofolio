import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/ProjectForm";
import AdminShell from "@/components/AdminShell";
import { getProjectById } from "@/lib/projects";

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

  return (
    <AdminShell
      active="projects"
      title={`Edit: ${project.title}`}
      narrow
      actions={
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
      }
    >
      {error && (
        <p className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">{error}</p>
      )}
      <ProjectForm project={project} />
    </AdminShell>
  );
}
