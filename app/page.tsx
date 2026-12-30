import type { Metadata } from "next";
import { ArrowDown, Brain, Cpu, Gamepad2, HeartHandshake } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CursorGlow from "@/components/CursorGlow";
import ProjectGrid from "@/components/ProjectGrid";
import HeroDemo from "@/components/HeroDemo";
import { GithubIcon, LinkedinIcon } from "@/components/Icons";
import { getPublishedProjects } from "@/lib/projects";
import { PROFILE } from "@/lib/types";

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/" } };

const SKILLS = [
  "Python", "Google Colab", "PyTorch", "Arduino", "Figma",
  "Machine Learning", "Computer Vision", "Next.js", "Supabase", "itch.io",
];

const WORDS = ["games.", "AI models.", "mobile apps.", "IoT devices."];

const FOCUS = [
  {
    icon: Brain,
    title: "AI & ML",
    text: "Training and comparing vision models such as ConvNeXt-Tiny, EfficientNet and Swin, and measuring speed and memory for real.",
  },
  {
    icon: Cpu,
    title: "IoT & Embedded",
    text: "Connecting cameras, microcontrollers and displays into devices that react to the physical world.",
  },
  {
    icon: Gamepad2,
    title: "Apps & Games",
    text: "Browser games with online leaderboards, plus web and mobile apps built with Next.js and Supabase.",
  },
  {
    icon: HeartHandshake,
    title: "Community impact",
    text: "Drawn to waste sorting, scam awareness, education and healthcare: problems people actually have.",
  },
];

export default async function Home() {
  const projects = await getPublishedProjects();
  const games = projects.filter((p) => p.category === "Games").length;
  const STATS = [
    { n: String(projects.length), label: "projects built" },
    { n: String(games), label: "games with online leaderboards" },
    { n: "3", label: "vision models compared in one project" },
    { n: "Computer Science", label: "BINUS Bandung", long: true },
  ];

  return (
    <main className="relative overflow-x-clip">
      <CursorGlow />
      <Nav home />

      {/* Hero */}
      <section className="relative px-5 pb-16 pt-32 sm:pt-40">
        <div className="grid-bg absolute inset-0" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <Reveal>
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-4 py-2 text-sm text-white/70 backdrop-blur">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Open to internships · {PROFILE.school}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
                I build
                <span className="word-swap">
                  <span className="sizer" aria-hidden>
                    mobile apps.
                  </span>
                  {WORDS.map((w) => (
                    <span key={w} className="w text-gradient">
                      {w}
                    </span>
                  ))}
                </span>
                that help people.
              </h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
                Computer Science student in Bandung. From waste-sorting bins to games you
                can play in the browser, I turn everyday problems into things people use.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent2 px-7 py-3.5 font-semibold text-ink transition-transform hover:scale-105"
                >
                  Explore projects <ArrowDown className="h-4 w-4" />
                </a>
                <a
                  href={PROFILE.github}
                  data-track="github_hero"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/20 px-5 py-3.5 transition-colors hover:border-accent"
                >
                  <GithubIcon className="h-5 w-5" /> GitHub
                </a>
                <a
                  href={PROFILE.linkedin}
                  data-track="linkedin_hero"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/20 px-5 py-3.5 transition-colors hover:border-accent"
                >
                  <LinkedinIcon className="h-5 w-5" /> LinkedIn
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.25}>
            <HeroDemo />
          </Reveal>
        </div>

        <div className="relative z-10 mx-auto mt-16 grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-panel/80 p-5 backdrop-blur">
              <p className={`text-gradient font-display font-extrabold ${s.long ? "text-2xl leading-[2.7rem] sm:text-3xl" : "text-4xl"}`}>{s.n}</p>
              <p className="mt-1 text-sm text-white/65">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Skills marquee */}
      <section aria-label="Tools and skills" className="relative z-10 overflow-hidden border-y border-line bg-panel/60 py-5">
        <div className="marquee text-lg font-semibold text-white/55">
          {[...SKILLS, ...SKILLS].map((t, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap">
              {t}
              <i className="block h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="relative z-10 mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className="text-sm font-semibold text-accent2">PROJECTS</p>
          <h2 className="mb-10 mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Things I&apos;ve built
          </h2>
        </Reveal>
        <ProjectGrid projects={projects} />
      </section>

      {/* About */}
      <section id="about" className="relative z-10 mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className="text-sm font-semibold text-accent2">ABOUT</p>
          <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Technology that creates <span className="text-gradient">meaningful value</span>.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            I&apos;m a Computer Science student at {PROFILE.school}. I like projects that
            start from a real problem, such as sorting waste, spotting scams or splitting a
            bill, and end in something you can open and use. I work across AI and machine
            learning, IoT, mobile and web, and I ship games for fun along the way.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FOCUS.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="h-full rounded-2xl border border-line bg-panel p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/60">
                <f.icon className="h-7 w-7 text-accent" />
                <h3 className="mt-4 font-display text-lg font-extrabold">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/65">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
