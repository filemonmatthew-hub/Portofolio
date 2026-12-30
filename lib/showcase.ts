import type { Project } from "./types";
import { splitDescription } from "./links";
import { SITE_URL } from "./site";
import { sortByCategorySize } from "./sort";

// Extras for the home page that the admin form does not have. Everything else (title, text,
// image, links, tech) comes from the database, so a new project works without an entry here.
// facts: key figures in the project window. words: extra search words. pos: crop of the card image.
type Extra = { facts?: [string, string][]; words?: string; community?: boolean; pos?: string };

const EXTRAS: Record<string, Extra> = {
  "last-sorter": { facts: [["11", "monster types"], ["6", "bosses"], ["22", "upgrades"]], pos: "50% 0" },
  "bengkel-kenangan": { facts: [["11", "main repairs"], ["12", "story days"], ["10", "upgrades"]] },
  "kang-parkir": { facts: [["9", "drivers"], ["10", "days"], ["3D", "scene built in code"]] },
  "warung-madura": { facts: [["7", "nights"], ["15", "customers to collect"], ["12", "achievements"]] },
  "awas-ketipu": { facts: [["200", "written chats"], ["12", "days"], ["4", "boss fights"]], community: true },
  "penjaga-kos": { facts: [["6", "CCTV cameras"], ["5", "nights"], ["29", "anomalies to find"]] },
  "ever-flow": { facts: [["13", "reports"], ["FIFO", "inventory costing"], ["30 days", "of daily backups"]] },
  "kotak-tugas": { facts: [["XP", "and levels"], ["3", "mini-game features"], ["Full stack", "Next.js app"]], community: true, pos: "0 0" },
  tabbit: { facts: [["On device", "receipt reading"], ["Offline", "on Android"], ["WhatsApp", "sharing"]] },
  nibble: { facts: [["1", "question answered daily"], ["Offline", "on Android"], ["1", "hungry hamster"]] },
  "waste-classification-convnext-tiny": { facts: [["95%", "validation accuracy"], ["5", "waste categories"], ["Live", "camera detection"]], words: "computer vision machine learning", community: true },
  "loan-eligibility-classification": { facts: [["Random Forest", "main focus"], ["Zenodo", "dataset"]], words: "machine learning" },
  "concurrent-vs-parallel-ai-workloads": { facts: [["Tesla T4", "GPU"], ["7", "waste classes"], ["ResNet18", "model"]], words: "computer vision machine learning python" },
  "music-recommendation-markov-chain": { facts: [["IEEE", "research paper"], ["PKM-KC", "project"]], words: "machine learning" },
  "music-bar": { facts: [["42 KB", "download"], ["3", "wave layers"], ["0", "audio recorded or sent"]], words: "windows desktop music visualizer c#" },
  verity: { facts: [["91%", "of 140 test scams caught"], ["256 KB", "model"], ["0", "internet permission"]], words: "machine learning", community: true },
  "planet-of-the-aves": { facts: [["3D", "visualization"], ["Figma", "prototype"]], words: "figma", community: true },
  airvue: { facts: [["App + gadget", "concept"], ["Figma", "prototype"]], words: "figma", community: true },
  "smart-waste-sorter": { facts: [["Camera", "recognizes the waste"], ["LCD", "shows the result"], ["Auto", "lid"]], words: "computer vision machine learning python", community: true, pos: "50% 47%" },
  "smart-fan-iot-arduino": { facts: [["Arduino", "controller"], ["Sensors", "trigger the fan"]] },
};

// Small demos live in public/home/demos.js; the hero card holds the other four.
export const HAS_DEMO = new Set([
  "music-bar", "kang-parkir", "warung-madura", "awas-ketipu", "tabbit", "nibble",
  "music-recommendation-markov-chain", "smart-waste-sorter",
  "waste-classification-convnext-tiny", "last-sorter", "verity", "smart-fan-iot-arduino",
]);

// Covers are resized by the image optimizer. Other hosts are shown as they are.
export function cover(url: string | null, width: 640 | 1200) {
  if (!url) return null;
  const src = url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) : url;
  const known = src.startsWith("/") || src.startsWith("https://rnzahxgzewikdzzitkiu.supabase.co/storage/v1/object/public/project-images/");
  return known ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : src;
}

const web = (url: string | null) => (url && /^https?:\/\//i.test(url) ? url : null);

export function toShowcase(projects: Project[]) {
  return sortByCategorySize(projects).map((p) => {
    const x = EXTRAS[p.slug] ?? {};
    const text = splitDescription(p.description);
    return {
      s: p.slug, t: p.title, c: p.category, tag: p.tagline, tech: p.tech,
      st: p.status === "Completed" ? null : p.status,
      d: text.paragraphs, f: x.facts ?? [], k: [x.words, ...p.tags].filter(Boolean).join(" ").toLowerCase(),
      com: Boolean(x.community), pos: x.pos ?? "50% 0", try: HAS_DEMO.has(p.slug),
      img: cover(p.image_url, 640), full: cover(p.image_url, 1200),
      play: text.play?.startsWith(SITE_URL) ? text.play.slice(SITE_URL.length) : text.play,
      apk: text.apk, win: text.win, demo: web(p.demo_url), repo: web(p.repo_url),
    };
  });
}
export type Showcase = ReturnType<typeof toShowcase>[number];
