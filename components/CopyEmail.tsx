"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { PROFILE } from "@/lib/types";

export default function CopyEmail({ className = "" }: { className?: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const el = document.createElement("textarea");
      el.value = PROFILE.email;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      data-track="copy_email"
      className={`inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/20 px-5 py-3 font-medium transition-colors hover:border-accent2 ${className}`}
    >
      {done ? <Check className="h-4 w-4 text-accent2" /> : <Copy className="h-4 w-4" />}
      {done ? "Copied!" : "Copy email"}
    </button>
  );
}
