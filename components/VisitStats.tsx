"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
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

export default function VisitStats() {
  const path = usePathname();

  useEffect(() => {
    if (!path.startsWith("/admin") || path === "/admin/login") return;
    try {
      localStorage.setItem(OWNER, "1");
    } catch {}
  }, [path]);

  return <Analytics beforeSend={beforeSend} />;
}
