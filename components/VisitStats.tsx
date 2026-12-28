"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { pageview } from "@vercel/analytics";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const OWNER = "stats-owner";

function isOwner() {
  try {
    return localStorage.getItem(OWNER) === "1";
  } catch {
    return false;
  }
}

// Leave out the admin and the owner's own browser, and never send query strings or
// hashes: on /masuk they hold sign-in codes.
function beforeSend(event: BeforeSendEvent) {
  const url = new URL(event.url);
  if (isOwner() || url.pathname.startsWith("/admin")) return null;
  return { ...event, url: url.origin + url.pathname };
}

// Custom events need a paid plan, so button clicks are counted as page views under /klik/.
function clickName(link: HTMLAnchorElement) {
  const href = link.href;
  if (href.startsWith("mailto:")) return "email";
  if (!/^https?:/.test(href)) return null;
  const url = new URL(href);
  const slug = location.pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const at = (name: string) => (slug ? `${slug}/${name}` : name);
  if (url.pathname.endsWith(".apk")) return at("download-apk");
  if (url.pathname.startsWith("/games/")) return at("main-di-situs");
  if (url.origin === location.origin) return null;
  if (url.hostname.endsWith("linkedin.com")) return "linkedin";
  if (link.textContent?.includes("Live demo")) return at("live-demo");
  if (link.textContent?.includes("Source code")) return at("source-code");
  if (url.hostname === "github.com") return at("github");
  return at("link-lain");
}

export default function VisitStats() {
  const path = usePathname();

  useEffect(() => {
    if (!path.startsWith("/admin") || path === "/admin/login") return;
    try {
      localStorage.setItem(OWNER, "1");
    } catch {}
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || location.pathname.startsWith("/admin")) return;
      const name = clickName(link);
      if (name) pageview({ route: `/klik/${name}`, path: `/klik/${name}` });
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return <Analytics beforeSend={beforeSend} />;
}
