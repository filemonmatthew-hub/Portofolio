import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { GithubIcon } from "@/components/Icons";
import { getProjectBySlug } from "@/lib/projects";

export const revalidate = 60;

// Turns [label](https://...) in a description into a link.
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g).map((part, i) => {
    const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
    return link ? (
      <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="text-accent2 underline underline-offset-4">
        {link[1]}
      </a>
    ) : (
      part
    );
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <main className="relative">
      <Nav />
      <article className="mx-auto max-w-4xl px-5 pb-24 pt-32">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> All projects
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="rounded-full bg-accent/20 px-3 py-1 text-accent">{project.category}</span>
          <span className="rounded-full border border-line px-3 py-1 text-muted">{project.status}</span>
          {project.year && <span className="text-muted">{project.year}</span>}
        </div>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">{project.title}</h1>
        <p className="mt-4 text-xl text-muted">{project.tagline}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent2 px-6 py-2.5 font-medium text-ink transition-transform hover:scale-105"
            >
              <ExternalLink className="h-4 w-4" /> Live demo
            </a>
          )}
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-2.5 transition-colors hover:border-accent"
            >
              <GithubIcon className="h-4 w-4" /> Source code
            </a>
          )}
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-accent/25 via-panel to-accent2/15">
          {project.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.image_url} alt={project.title} className="w-full" />
          ) : (
            <div className="flex h-64 items-center justify-center font-mono text-7xl font-bold text-white/10">
              {project.title.split(" ").slice(0, 2).map((w) => w[0]).join("")}
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_240px]">
          <div>
            <h2 className="mb-3 font-mono text-sm text-accent2">Overview</h2>
            <p className="whitespace-pre-line leading-relaxed text-white/85">{withLinks(project.description)}</p>
          </div>
          <aside className="space-y-6">
            <div>
              <h3 className="mb-3 font-mono text-sm text-accent2">Tech stack</h3>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span key={t} className="rounded-md border border-line bg-panel px-2.5 py-1 font-mono text-xs">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            {project.tags.length > 0 && (
              <div>
                <h3 className="mb-3 font-mono text-sm text-accent2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <span key={t} className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
      <Footer />
    </main>
  );
}
