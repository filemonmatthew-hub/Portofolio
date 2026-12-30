"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, busy, className = "" }: { children: React.ReactNode; busy: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent2 px-7 font-semibold text-ink transition hover:shadow-[0_12px_40px_-10px_rgba(34,211,238,.6)] active:scale-[.98] disabled:opacity-60 ${className}`}
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? busy : children}
    </button>
  );
}
