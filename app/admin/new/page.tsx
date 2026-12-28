import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/ProjectForm";
import AdminShell from "@/components/AdminShell";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <AdminShell
      active="projects"
      title="New project"
      subtitle="Fill in the details. You can change everything later."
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
      <ProjectForm />
    </AdminShell>
  );
}
