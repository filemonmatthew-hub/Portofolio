import type { Project } from "./types";

// Group projects by category, biggest category first. Ties keep their original order,
// and projects inside a category keep the sort order from the database.
// Used by both the public site and the admin list so they always match.
export function sortByCategorySize(list: Project[]): Project[] {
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
