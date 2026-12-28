import Link from "next/link";
import { BarChart3, FolderKanban, ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";

const LINKS = [
  { id: "projects", href: "/admin", label: "Projects", icon: FolderKanban },
  { id: "stats", href: "/admin/stats", label: "Statistics", icon: BarChart3 },
] as const;

export default function AdminShell({
  active,
  title,
  subtitle,
  actions,
  children,
  narrow = false,
}: {
  active: "projects" | "stats";
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <div className="relative min-h-screen">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]" />

      <header className="sticky top-0 z-30 border-b border-line bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-display text-lg font-extrabold tracking-tight">
              <span className="text-gradient">Filemon</span> Admin
            </Link>
            <nav className="flex items-center gap-1">
              {LINKS.map((l) => (
                <Link
                  key={l.id}
                  href={l.href}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors ${
                    active === l.id
                      ? "bg-accent/20 text-white"
                      : "text-muted hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <l.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-white"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">View site</span>
            </Link>
            <form action={logout}>
              <button
                aria-label="Sign out"
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-red-400/60 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className={`relative z-10 mx-auto px-5 py-10 ${narrow ? "max-w-3xl" : "max-w-5xl"}`}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}
