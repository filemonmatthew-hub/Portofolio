"use client";

import { Trash2 } from "lucide-react";

export default function DeleteButton({ title }: { title: string }) {
  return (
    <button
      aria-label={`Delete ${title}`}
      onClick={(e) => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) e.preventDefault();
      }}
      className="rounded-xl border border-line p-2.5 text-red-400 transition-colors hover:border-red-400/70 hover:bg-red-500/10"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
