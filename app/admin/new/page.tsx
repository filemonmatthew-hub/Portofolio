import Link from "next/link";
import ProjectForm from "@/components/ProjectForm";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/admin" className="text-sm text-muted hover:text-white">← Back</Link>
      <h1 className="mb-8 mt-3 text-2xl font-bold">New project</h1>
      {error && <p className="mb-6 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      <ProjectForm />
    </main>
  );
}
