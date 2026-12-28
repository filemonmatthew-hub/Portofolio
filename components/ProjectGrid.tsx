"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/lib/types";

// Group projects by category, biggest category first. Ties keep their original order,
// and projects inside a category keep the sort order from the database.
function sortByCategorySize(list: Project[]) {
  const count = new Map<string, number>();
  const firstSeen = new Map<string, number>();
  list.forEach((p, i) => {
    count.set(p.category, (count.get(p.category) ?? 0) + 1);
    if (!firstSeen.has(p.category)) firstSeen.set(p.category, i);
  });
  return list
    .map((p, i) => ({ p, i }))
    .sort(
      (a, b) =>
        count.get(b.p.category)! - count.get(a.p.category)! ||
        firstSeen.get(a.p.category)! - firstSeen.get(b.p.category)! ||
        a.i - b.i,
    )
    .map((x) => x.p);
}

export default function ProjectGrid({ projects: unsorted }: { projects: Project[] }) {
  const projects = useMemo(() => sortByCategorySize(unsorted), [unsorted]);
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  );
  const [active, setActive] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = projects.filter((p) => {
    const matchCat = active === "All" || p.category === active;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      [p.title, p.tagline, ...p.tags, ...p.tech].join(" ").toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`min-h-11 rounded-full border px-5 py-2 text-[15px] font-medium transition-colors ${
                active === c
                  ? "border-accent bg-accent text-white"
                  : "border-line bg-panel text-white/80 hover:border-accent/60 hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative block sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects or tech..."
            className="input pl-9"
          />
        </label>
      </div>

      <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              <ProjectCard project={p} index={projects.indexOf(p)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-muted">No projects match your search.</p>
      )}
    </div>
  );
}