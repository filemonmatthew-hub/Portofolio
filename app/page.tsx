import type { Metadata } from "next";
import "./home.css";
import HomeScripts from "@/components/HomeScripts";
import { getPublishedProjects } from "@/lib/projects";
import { homeHtml } from "@/lib/home-html";
import { toShowcase } from "@/lib/showcase";

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const projects = toShowcase(await getPublishedProjects());
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: homeHtml(projects) }} />
      <HomeScripts />
    </>
  );
}
