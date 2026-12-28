"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";

// Cover colours used when a project has no uploaded image.
const COVERS: Record<string, string> = {
  Web: "from-blue-700 to-cyan-400",
  "AI / ML": "from-violet-700 to-purple-400",
  IoT: "from-cyan-700 to-emerald-400",
  Mobile: "from-pink-700 to-rose-400",
  Games: "from-orange-600 to-yellow-400",
};

function trackMouse(e: React.MouseEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const cover = COVERS[project.category] ?? "from-accent to-accent2";
  return (
    <Link
      href={`/projects/${project.slug}`}
      onMouseMove={trackMouse}
      className="card-glow group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-line bg-panel transition-all duration-300 hover:-translate-y-2 hover:border-accent hover:shadow-[0_24px_60px_-20px_rgba(139,92,246,0.55)]"
    >
      <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${cover}`}>
        {project.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image_url}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            />
            <span
              aria-hidden
              className="absolute -bottom-3 right-5 font-display text-8xl font-extrabold leading-none text-white/25"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </>
        )}
        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-ink/70 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">
          {project.category}
        </span>
        {project.status !== "Completed" && (
          <span className="absolute right-4 top-4 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold">
            {project.status}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-extrabold leading-snug tracking-tight">
            {project.title}
          </h3>
          <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent2" />
        </div>
        <p className="text-[15px] leading-relaxed text-white/65">{project.tagline}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {project.tech.slice(0, 4).map((t) => (
            <span
              key={t}
              className="rounded-lg border border-line bg-ink px-2.5 py-1 text-xs text-white/60"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
