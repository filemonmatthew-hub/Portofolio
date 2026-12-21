import type { Project } from "./types";

// Shown automatically until Supabase is connected, and as a fallback if it is empty.
// Edit or replace these from /admin once the database is set up.
export const SEED_PROJECTS: Project[] = [
  {
    id: "seed-kotak-tugas",
    slug: "kotak-tugas",
    title: "Kotak Tugas",
    tagline: "Assignment submission and grading platform for design classes.",
    description:
      "A web platform where design students submit their assignments and the lecturer reviews and grades them in one place. The interface is being redesigned as an arcade-style game system with pixel art, XP and levels, a class-wide Boss Battle, a Weekly Challenge where the class votes on submitted art, and unlockable Pixel Avatars.",
    category: "Web",
    tags: ["Education", "Gamification", "Full-stack"],
    tech: ["Next.js", "Supabase", "Vercel", "GitHub"],
    status: "In progress",
    featured: true,
    published: true,
    image_url: null,
    demo_url: null,
    repo_url: null,
    year: 2026,
    sort_order: 1,
  },
  {
    id: "seed-smart-waste-sorter",
    slug: "smart-waste-sorter",
    title: "Smart Waste Sorter",
    tagline: "An IoT bin that recognizes waste and opens the right lid.",
    description:
      "A camera scans the waste before disposal, a classifier identifies the type, the result appears on an LCD, and the matching bin lid opens automatically. A companion app shows each result and the total waste broken down by type. The classifier is a ConvNeXt-Tiny model trained in Google Colab with realtime camera detection and a button to flag wrong predictions so the model can learn from corrections.",
    category: "IoT",
    tags: ["IoT", "Computer Vision", "Sustainability"],
    tech: ["ConvNeXt-Tiny", "PyTorch", "Google Colab", "Arduino", "Tinkercad"],
    status: "In progress",
    featured: true,
    published: true,
    image_url: null,
    demo_url: null,
    repo_url: null,
    year: 2026,
    sort_order: 2,
  },
  {
    id: "seed-trashbox-os-aol",
    slug: "trashbox-concurrent-vs-parallel",
    title: "Concurrent vs Parallel AI Workloads",
    tagline: "Measuring VRAM and execution time on a GPU for an Operating Systems project.",
    description:
      "An Operating Systems assignment that compares running AI workloads concurrently and in parallel on the same GPU. A ResNet18 image classifier is trained on the 7-class TrashBox waste dataset on a Google Colab Tesla T4, while VRAM usage and execution time are measured for each approach.",
    category: "AI / ML",
    tags: ["AI", "Operating Systems", "Benchmark"],
    tech: ["PyTorch", "ResNet18", "Google Colab", "Tesla T4"],
    status: "Completed",
    featured: false,
    published: true,
    image_url: null,
    demo_url: null,
    repo_url: null,
    year: 2026,
    sort_order: 3,
  },
];
