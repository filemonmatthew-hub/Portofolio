import Link from "next/link";
import { BarChart3, FolderKanban, ExternalLink, LogOut, Plus } from "lucide-react";
import { logout } from "@/app/admin/actions";

const LINKS = [
  { id: "projects", href: "/admin", label: "Projects", icon: FolderKanban },
  { id: "new", href: "/admin/new", label: "New project", icon: Plus },
  { id: "stats", href: "/admin/stats", label: "Statistics", icon: BarChart3 },
] as const;

export default function AdminShell({
  active,
  title,
  subtitle,
  actions,
  children,
}: {
  active: (typeof LINKS)[number]["id"];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const side =
    "flex min-h-11 items-center gap-3 rounded-xl px-4 text-[15px] font-medium transition-colors";
  return (
    <div className="relative min-h-screen lg:pl-60">
      <div className="pointer-events-none fixed -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]" />

      <aside className="sticky top-0 z-30 border-b border-line bg-panel/90 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 lg:border-b-0 lg:border-r">
        <div className="flex h-full items-center gap-2 px-4 py-3 lg:flex-col lg:items-stretch lg:py-6">
          <Link href="/admin" className="mr-auto whitespace-nowrap px-1 font-display text-lg font-extrabold tracking-tight lg:mb-7 lg:mr-0 lg:px-4">
            <span className="text-gradient">Filemon</span> <span className="hidden sm:inline">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex gap-1 lg:flex-col">
            {LINKS.map((l) => (
              <Link
                key={l.id}
                href={l.href}
                aria-label={l.label}
                aria-current={active === l.id ? "page" : undefined}
                className={`${side} ${
                  active === l.id
                    ? "bg-accent text-white shadow-[0_10px_30px_-10px_rgba(139,92,246,.9)]"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`}
              >
                <l.icon className="h-[18px] w-[18px]" />
                <span className="hidden sm:inline">{l.label}</span>
              </Link>
            ))}
          </nav>
          <div className="flex gap-1 lg:mt-auto lg:flex-col">
            <a href="/" target="_blank" aria-label="View site" className={`${side} text-white/65 hover:bg-white/5 hover:text-white`}>
              <ExternalLink className="h-[18px] w-[18px]" />
              <span className="hidden lg:inline">View site</span>
            </a>
            <form action={logout}>
              <button aria-label="Sign out" className={`${side} w-full text-white/65 hover:bg-red-500/10 hover:text-red-300`}>
                <LogOut className="h-[18px] w-[18px]" />
                <span className="hidden lg:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-8 lg:px-10 lg:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 text-white/65">{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}
