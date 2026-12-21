import { ArrowDown, Brain, Cpu, Smartphone, HeartHandshake } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CursorGlow from "@/components/CursorGlow";
import Typewriter from "@/components/Typewriter";
import ProjectGrid from "@/components/ProjectGrid";
import { GithubIcon, LinkedinIcon } from "@/components/Icons";
import { getPublishedProjects } from "@/lib/projects";
import { PROFILE } from "@/lib/types";

export const revalidate = 60;

const FOCUS = [
  {
    icon: Brain,
    title: "AI & Machine Learning",
    text: "Training and evaluating models such as ResNet18 and ConvNeXt-Tiny, with real measurements of speed and memory.",
  },
  {
    icon: Cpu,
    title: "IoT & Embedded",
    text: "Connecting cameras, microcontrollers and displays into devices that react to the physical world.",
  },
  {
    icon: Smartphone,
    title: "Mobile & Web Apps",
    text: "Building full-stack products with Next.js and Supabase, and mobile apps for healthcare and education.",
  },
  {
    icon: HeartHandshake,
    title: "Community Impact",
    text: "Drawn to design thinking and to technology that creates meaningful value for the people around it.",
  },
];

export default async function Home() {
  const projects = await getPublishedProjects();

  return (
    <main className="relative overflow-x-clip">
      <CursorGlow />
      <Nav home />

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center px-5 pt-16">
        <div className="grid-bg absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-4 py-1.5 font-mono text-xs text-muted backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Available for internships
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight sm:text-7xl">
              Hi, I&apos;m <span className="text-gradient">Filemon</span>.
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-5 text-xl text-muted sm:text-2xl">
              I build{" "}
              <Typewriter
                words={[
                  "AI-powered tools",
                  "smart IoT devices",
                  "mobile applications",
                  "web platforms",
                ]}
              />
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-muted">
              Computer Science student at {PROFILE.school}, with a background in
              programming, AI, machine learning and mobile development, and project
              experience in healthcare and education.
            </p>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent2 px-7 py-3 font-medium text-ink transition-transform hover:scale-105"
              >
                View my projects <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="rounded-full border border-line p-3.5 transition-colors hover:border-accent"
              >
                <GithubIcon className="h-5 w-5" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="rounded-full border border-line p-3.5 transition-colors hover:border-accent"
              >
                <LinkedinIcon className="h-5 w-5" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About */}
      <section id="about" className="relative z-10 mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className="font-mono text-sm text-accent2">01 / About</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold sm:text-4xl">
            Technology that creates <span className="text-gradient">meaningful value</span>.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FOCUS.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="h-full rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-accent/50">
                <f.icon className="h-7 w-7 text-accent" />
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="relative z-10 mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className="font-mono text-sm text-accent2">02 / Projects</p>
          <h2 className="mt-2 mb-10 text-3xl font-bold sm:text-4xl">Selected work</h2>
        </Reveal>
        <ProjectGrid projects={projects} />
      </section>

      <Footer />
    </main>
  );
}
