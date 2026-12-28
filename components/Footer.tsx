import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import CopyEmail from "./CopyEmail";
import { PROFILE } from "@/lib/types";
import { gmailComposeUrl } from "@/lib/mail";

export default function Footer() {
  return (
    <footer id="contact" className="relative z-10 px-5 pb-10 pt-10">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-white/15 bg-panel bg-[radial-gradient(circle_at_15%_0%,rgba(139,92,246,0.4),transparent_55%),radial-gradient(circle_at_90%_100%,rgba(34,211,238,0.25),transparent_55%)] px-6 py-14 sm:px-14 sm:py-20">
        <p className="text-sm font-semibold text-accent2">CONTACT</p>
        <h2 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Let&apos;s build something <span className="text-gradient">useful</span> together.
        </h2>
        <p className="mt-5 max-w-xl text-lg text-white/70">
          I&apos;m looking for an internship where I can learn fast, ship real work and
          contribute to technology that helps people.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a
            href={gmailComposeUrl()}
            data-track="email_footer"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-ink transition-transform hover:scale-[1.03]"
          >
            <Mail className="h-4 w-4" /> {PROFILE.email}
          </a>
          <CopyEmail />
          <a
            href={PROFILE.linkedin}
            data-track="linkedin_footer"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/20 px-5 py-3 transition-colors hover:border-accent2"
          >
            <LinkedinIcon className="h-4 w-4" /> LinkedIn
          </a>
          <a
            href={PROFILE.github}
            data-track="github_footer"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/20 px-5 py-3 transition-colors hover:border-accent2"
          >
            <GithubIcon className="h-4 w-4" /> GitHub
          </a>
        </div>
      </div>
      <p className="mt-8 text-center text-xs text-muted">
        © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.school}
      </p>
    </footer>
  );
}
