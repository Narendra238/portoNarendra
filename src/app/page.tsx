import React from "react";
import PortfolioClient from "@/components/PortfolioClient";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  PROJECTS_DATA,
  EXPERIENCES_DATA,
  CERTIFICATES_DATA,
  SOCIALS_DATA,
  ProjectItem,
  ExperienceItem,
  CertificateItem,
} from "@/data/portfolio";

export const revalidate = 60;

async function getPortfolioData() {
  if (!supabase || !isSupabaseConfigured) {
    return {
      projects: PROJECTS_DATA,
      experiences: EXPERIENCES_DATA,
      certificates: CERTIFICATES_DATA,
      dataSource: "local-seed" as const,
    };
  }

  try {
    const [projRes, expRes, certRes] = await Promise.all([
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("experiences").select("*").order("sort_order", { ascending: true }),
      supabase.from("certificates").select("*").order("sort_order", { ascending: true }),
    ]);

    const projects: ProjectItem[] =
      projRes.data && projRes.data.length > 0
        ? projRes.data.map((p, idx) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            category: p.category,
            description: p.description,
            highlight: p.highlight || "",
            tech_stack: p.tech_stack || [],
            github_url: p.github_url || "#",
            live_url: p.live_url,
            is_private: Boolean(p.is_private),
            is_featured: Boolean(p.is_featured),
            year: p.year || "2026",
            code_preview:
              PROJECTS_DATA[idx]?.code_preview || "Supabase Dynamic Project Record",
          }))
        : PROJECTS_DATA;

    const experiences: ExperienceItem[] =
      expRes.data && expRes.data.length > 0 ? expRes.data : EXPERIENCES_DATA;

    const certificates: CertificateItem[] =
      certRes.data && certRes.data.length > 0
        ? certRes.data.map((c) => ({
            ...c,
            file_type: c.drive_url?.includes("1REzwGkkoboUFfH0XxuKZJ8oUDq1xCJQN")
              ? "JPG"
              : "PDF",
          }))
        : CERTIFICATES_DATA;

    return {
      projects,
      experiences,
      certificates,
      dataSource: "supabase" as const,
    };
  } catch {
    return {
      projects: PROJECTS_DATA,
      experiences: EXPERIENCES_DATA,
      certificates: CERTIFICATES_DATA,
      dataSource: "local-seed" as const,
    };
  }
}

export default async function HomePage() {
  const { projects, experiences, certificates, dataSource } = await getPortfolioData();

  return (
    <PortfolioClient
      initialProjects={projects}
      initialExperiences={experiences}
      initialCertificates={certificates}
      socials={SOCIALS_DATA}
      dataSource={dataSource}
    />
  );
}
