"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

// Counts visits and clicks without cookies or names. The database only keeps a salted one-day hash of the IP to cap spam.
// - one "visit" per browser per day
// - one "project_view" each time a project page opens
// - one "click" for every element that carries data-track="label" (and optional data-slug)
// Open the site once with ?notrack=1 to stop counting your own visits in that browser.

const KEY_DAY = "pf_visit_day";
const KEY_OFF = "pf_notrack";

function enabled() {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get("notrack") === "1") localStorage.setItem(KEY_OFF, "1");
    if (params.get("notrack") === "0") localStorage.removeItem(KEY_OFF);
    return localStorage.getItem(KEY_OFF) !== "1";
  } catch {
    return true;
  }
}

function send(type: "visit" | "project_view" | "click", slug?: string | null, label?: string | null) {
  try {
    void createClient()
      .from("events")
      .insert({ type, slug: slug ?? null, label: label ?? null })
      .then(() => {});
  } catch {
    // Never let analytics break the page.
  }
}

export default function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin") || !enabled()) return;

    try {
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(KEY_DAY) !== today) {
        localStorage.setItem(KEY_DAY, today);
        send("visit");
      }
    } catch {
      send("visit");
    }

    const m = pathname.match(/^\/projects\/([^/]+)/);
    if (m) send("project_view", decodeURIComponent(m[1]));
  }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (window.location.pathname.startsWith("/admin") || !enabled()) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      send("click", el.dataset.slug, el.dataset.track);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
