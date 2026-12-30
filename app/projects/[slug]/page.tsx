import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Gamepad2, Play, Smartphone } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { GithubIcon } from "@/components/Icons";
import { getProjectBySlug } from "@/lib/projects";
import { previewImage } from "@/lib/site";
import { splitDescription } from "@/lib/links";
import { HAS_DEMO, cover } from "@/lib/showcase";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = await getProjectBySlug((await params).slug);
  if (!project) return {};
  const title = `${project.title} | Filemon Matthew`;
  const url = `/projects/${project.slug}`;
  return {
    title,
    description: project.tagline,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: "Filemon Matthew",
      title,
      description: project.tagline,
      url,
      ...(project.image_url ? { images: [{ url: previewImage(project.image_url), alt: project.title }] } : {}),
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const text = splitDescription(project.description);
  const others = text.links.filter((l) => l.url !== text.play && l.url !== text.apk);
  const plain = "inline-flex min-h-12 items-center gap-2 rounded-2xl border border-white/20 px-6 font-medium transition-colors hover:border-accent";

  return (
    <main className="relative">
      <Nav />
      <article className="mx-auto max-w-4xl px-5 pb-24 pt-32">
        <a
          href="/#projects"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> All projects
        </a>

        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm font-medium">
          <span className="rounded-full bg-accent/25 px-4 py-1.5 text-violet-200">{project.category}</span>
          <span className="rounded-full border border-line px-4 py-1.5 text-white/70">{project.status}</span>
          {project.year && <span className="text-muted">{project.year}</span>}
        </div>

        <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">{project.title}</h1>
        <p className="mt-4 text-xl text-white/70">{project.tagline}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          {HAS_DEMO.has(project.slug) && (
            <a href={`/#p-${project.slug}`} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent2 px-6 font-semibold text-ink transition-transform hover:scale-105">
              <Gamepad2 className="h-4 w-4" /> Try the mini version
            </a>
          )}
          {text.play && (
            <a href={text.play} data-track="play_full" data-slug={project.slug} target="_blank" rel="noreferrer" className={plain}><Play className="h-4 w-4" /> Play full screen</a>
          )}
          {project.demo_url && (
            <a href={project.demo_url} data-track="live_demo" data-slug={project.slug} target="_blank" rel="noreferrer" className={plain}><ExternalLink className="h-4 w-4" /> {project.demo_url.includes("itch.io") ? "itch.io page" : "Live demo"}</a>
          )}
          {text.apk && (
            <a href={text.apk} data-track="android_app" data-slug={project.slug} className={plain}><Smartphone className="h-4 w-4" /> Android app</a>
          )}
          {project.repo_url && (
            <a href={project.repo_url} data-track="source_code" data-slug={project.slug} target="_blank" rel="noreferrer" className={plain}><GithubIcon className="h-4 w-4" /> {project.repo_url.includes("github.com") ? "Source code" : "Project files"}</a>
          )}
          {others.map((l) => (
            <a key={l.url} href={l.url} data-track={l.url === text.win ? "windows_app" : undefined} data-slug={project.slug} target="_blank" rel="noreferrer" className={plain}>{l.label}</a>
          ))}
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-accent/25 via-panel to-accent2/15">
          {project.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover(project.image_url, 1200) ?? project.image_url} alt={project.title} className="w-full" />
          ) : (
            <div className="flex h-64 items-center justify-center font-display text-7xl font-bold text-white/10">
              {project.title.split(" ").slice(0, 2).map((w) => w[0]).join("")}
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_240px]">
          <div>
            <h2 className="mb-4 font-display text-xl font-extrabold tracking-tight">Overview</h2>
            {text.paragraphs.map((p, i) => (
              <p key={i} className="mb-5 whitespace-pre-line text-[17px] leading-relaxed text-white/85">{p}</p>
            ))}
          </div>
          <aside className="space-y-6">
            <div>
              <h3 className="mb-4 font-display text-xl font-extrabold tracking-tight">Tech stack</h3>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span key={t} className="rounded-md border border-line bg-panel px-2.5 py-1 text-sm">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            {project.tags.length > 0 && (
              <div>
                <h3 className="mb-4 font-display text-xl font-extrabold tracking-tight">Tags</h3>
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
