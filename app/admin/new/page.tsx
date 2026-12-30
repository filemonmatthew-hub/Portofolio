import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/ProjectForm";
import { getAllProjectsForAdmin } from "@/lib/projects";
import AdminShell from "@/components/AdminShell";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = [...new Set((await getAllProjectsForAdmin()).map((p) => p.category))];
  return (
    <AdminShell
      active="new"
      title="New project"
      subtitle="You can change everything later."
      actions={
        <Link href="/admin" className="inline-flex items-center gap-2 min-h-11 text-white/65 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </Link>
      }
    >
      {error && (
        <p className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">{error}</p>
      )}
      <ProjectForm categories={categories} />
    </AdminShell>
  );
}
