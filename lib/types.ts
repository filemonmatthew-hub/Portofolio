export type Project = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  tech: string[];
  status: string;
  featured: boolean;
  published: boolean;
  image_url: string | null;
  demo_url: string | null;
  repo_url: string | null;
  year: number | null;
  sort_order: number;
  created_at?: string;
};

export type ProjectInput = Omit<Project, "id" | "created_at">;

export const PROFILE = {
  name: "Filemon Matthew",
  role: "Computer Science Student",
  school: "BINUS University @Bandung",
  location: "Bandung, Indonesia",
  github: "https://github.com/filemonmatthew-hub",
  linkedin: "https://www.linkedin.com/in/filemon-matthew-64734a329/",
  email: "filemonmatthew@gmail.com",
};
