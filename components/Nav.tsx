import Link from "next/link";
import { PROFILE } from "@/lib/types";

export default function Nav({ home = false }: { home?: boolean }) {
  const prefix = home ? "" : "/";
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-ink/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="font-mono text-sm font-semibold tracking-tight">
          <span className="text-gradient">filemon</span>
          <span className="text-muted">.dev</span>
        </Link>
        <div className="flex items-center gap-6 text-sm text-muted">
          <a href={`${prefix}#about`} className="hidden transition-colors hover:text-white sm:block">
            About
          </a>
          <a href={`${prefix}#projects`} className="transition-colors hover:text-white">
            Projects
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            className="rounded-full bg-white px-4 py-1.5 font-medium text-ink transition-transform hover:scale-105"
          >
            Hire me
          </a>
        </div>
      </nav>
    </header>
  );
}
