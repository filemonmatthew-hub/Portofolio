import Link from "next/link";
import { gmailComposeUrl } from "@/lib/mail";

export default function Nav({ home = false }: { home?: boolean }) {
  const prefix = home ? "" : "/";
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-line bg-panel/75 pl-6 pr-2 backdrop-blur-xl">
        <Link href="/" className="font-display text-base font-extrabold tracking-tight">
          <span className="text-gradient">Filemon</span> Matthew
        </Link>
        <div className="flex items-center gap-5 text-sm text-muted">
          <a href={`${prefix}#projects`} className="transition-colors hover:text-white">
            Projects
          </a>
          <a href={`${prefix}#about`} className="hidden transition-colors hover:text-white sm:block">
            About
          </a>
          <a href={`${prefix}#contact`} className="hidden transition-colors hover:text-white sm:block">
            Contact
          </a>
          <a
            href={gmailComposeUrl()}
            data-track="email_nav"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-white px-5 py-2.5 font-semibold text-ink transition-transform hover:scale-105"
          >
            Hire me
          </a>
        </div>
      </nav>
    </header>
  );
}
