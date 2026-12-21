import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { PROFILE } from "@/lib/types";

export default function Footer() {
  return (
    <footer id="contact" className="relative z-10 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 text-center">
        <p className="font-mono text-sm text-accent2">Open for internships</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold sm:text-5xl">
          Let&apos;s build something <span className="text-gradient">useful</span> together.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted">
          I am looking for an internship where I can learn fast, ship real work and
          contribute to technology that helps people.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-ink transition-transform hover:scale-105"
          >
            <Mail className="h-4 w-4" /> {PROFILE.email}
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 transition-colors hover:border-accent"
          >
            <LinkedinIcon className="h-4 w-4" /> LinkedIn
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 transition-colors hover:border-accent"
          >
            <GithubIcon className="h-4 w-4" /> GitHub
          </a>
        </div>
        <p className="mt-16 text-xs text-muted">
          © {new Date().getFullYear()} {PROFILE.name}. Built with Next.js and Supabase.
        </p>
      </div>
    </footer>
  );
}
