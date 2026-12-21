import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectForm from "@/components/ProjectForm";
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
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/admin" className="text-sm text-muted hover:text-white">← Back</Link>
      <h1 className="mb-8 mt-3 text-2xl font-bold">Edit: {project.title}</h1>
      {error && <p className="mb-6 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      <ProjectForm project={project} />
    </main>
  );
}
