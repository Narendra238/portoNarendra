import React from "react";
import PortfolioClient from "@/components/PortfolioClient";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  PROFILE_DATA,
  SERVICES_DATA,
  PROJECTS_DATA,
  EXPERIENCES_DATA,
  CERTIFICATES_DATA,
  SOCIALS_DATA,
  ProfileItem,
  ServiceItem,
  GuestbookItem,
  ProjectItem,
  ExperienceItem,
  CertificateItem,
  SocialItem,
} from "@/data/portfolio";

export const revalidate = 60;

interface PortfolioData {
  profile: ProfileItem;
  services: ServiceItem[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  certificates: CertificateItem[];
  socials: SocialItem[];
  guestbook: GuestbookItem[];
  dataSource: "supabase" | "local-seed";
}

const LOCAL_DATA: PortfolioData = {
  profile: PROFILE_DATA,
  services: SERVICES_DATA,
  projects: PROJECTS_DATA,
  experiences: EXPERIENCES_DATA,
  certificates: CERTIFICATES_DATA,
  socials: SOCIALS_DATA,
  guestbook: [],
  dataSource: "local-seed",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

function mapProfile(row: Row | null): ProfileItem {
  if (!row) return PROFILE_DATA;
  const d = PROFILE_DATA;
  return {
    name: row.name || d.name,
    shortName: row.short_name || d.shortName,
    title: row.title || d.title,
    location: row.location || d.location,
    coordinates: row.coordinates ?? d.coordinates,
    mapLat: Number(row.map_lat ?? d.mapLat),
    mapLng: Number(row.map_lng ?? d.mapLng),
    phone: row.phone ?? d.phone,
    email: row.email || d.email,
    university: row.university ?? d.university,
    degree: row.degree ?? d.degree,
    period: row.period ?? d.period,
    gpa: row.gpa ?? d.gpa,
    nim: row.nim ?? d.nim,
    summary: row.summary || d.summary,
    summaryEn: row.summary_en || d.summaryEn,
    academicFocus: row.academic_focus ?? d.academicFocus,
    thesis: row.thesis ?? d.thesis,
    msibReport: row.msib_report ?? d.msibReport,
    currentRoleLabel: row.current_role_label ?? d.currentRoleLabel,
    currentRoleTitle: row.current_role_title ?? d.currentRoleTitle,
    currentRoleDesc: row.current_role_desc ?? d.currentRoleDesc,
    sklUrl: row.skl_url ?? "",
    photoUrl: row.photo_url || d.photoUrl,
  };
}

async function getPortfolioData(): Promise<PortfolioData> {
  if (!supabase || !isSupabaseConfigured) return LOCAL_DATA;

  try {
    const [profileRes, servicesRes, projectsRes, expRes, certRes, socialRes, guestRes] =
      await Promise.all([
        supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
        supabase.from("services").select("*").order("sort_order", { ascending: true }),
        supabase.from("projects").select("*").order("sort_order", { ascending: true }),
        supabase.from("experiences").select("*").order("sort_order", { ascending: true }),
        supabase.from("certificates").select("*").order("sort_order", { ascending: true }),
        supabase.from("socials").select("*").order("sort_order", { ascending: true }),
        supabase
          .from("guestbook")
          .select("id, name, message, created_at")
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

    // Fallback ke data lokal bila query gagal, atau bila migrasi admin.sql belum dijalankan
    // dan tabelnya masih kosong. Setelah migrasi, tabel kosong dihormati (admin sengaja mengosongkan).
    const migrated = !profileRes.error;
    const useLocal = (res: { data: unknown[] | null; error: unknown }) =>
      Boolean(res.error) || (!migrated && !(res.data && res.data.length > 0));

    const projectsFailed = useLocal(projectsRes);
    const projectRows: Row[] = projectsRes.data ?? [];

    const projects: ProjectItem[] = projectsFailed
      ? PROJECTS_DATA
      : projectRows.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          category: p.category,
          description: p.description,
          highlight: p.highlight || "",
          tech_stack: p.tech_stack || [],
          github_url: p.github_url || "#",
          live_url: p.live_url || undefined,
          is_private: Boolean(p.is_private),
          is_featured: Boolean(p.is_featured),
          year: p.year || "",
          code_preview: p.code_preview || p.highlight || "",
          image_url: p.image_url || null,
        }));

    const experiences: ExperienceItem[] = useLocal(expRes)
      ? EXPERIENCES_DATA
      : (expRes.data ?? []).map((e: Row) => ({
          id: e.id,
          role: e.role,
          organization: e.organization,
          location: e.location || "",
          period: e.period,
          type: e.type,
          description: e.description || [],
          certificate_url: e.certificate_url || undefined,
        }));

    const rawCerts: Row[] = certRes.data ?? [];
    const hasDaspro = rawCerts.some((c) =>
      c.drive_url?.includes("10TUF38EHKtdnNY5M0E-pxAi50O8WJq3_")
    );
    const combinedCerts =
      !hasDaspro && rawCerts.length > 0
        ? [
            ...rawCerts,
            {
              id: "cert-asprak-daspro",
              title: "Sertifikat Asisten Praktikum — Dasar Pemrograman",
              issuer: "Laboratorium Informatika Universitas Ahmad Dahlan",
              year: "2024",
              category: "Asisten Praktikum",
              credential_id: "NIM 2200018238",
              drive_url:
                "https://drive.google.com/file/d/10TUF38EHKtdnNY5M0E-pxAi50O8WJq3_/view?usp=sharing",
              file_type: "PDF",
            },
          ]
        : rawCerts;

    const certificates: CertificateItem[] = useLocal(certRes)
      ? CERTIFICATES_DATA
      : combinedCerts.map((c: Row) => {
          const isBnspAds = c.drive_url?.includes("1cSBMtIR0U1pB1hBThc_ZthnnMhgyNbFj");
          return {
            id: c.id,
            title:
              isBnspAds && c.issuer === "RevoU"
                ? "Sertifikasi Kompetensi — Associate Data Science"
                : c.title,
            issuer:
              isBnspAds && c.issuer === "RevoU"
                ? "Badan Nasional Sertifikasi Profesi (BNSP) • LSP P1 UAD"
                : c.issuer,
            year: c.year,
            category: isBnspAds && c.issuer === "RevoU" ? "Sertifikasi Profesi" : c.category,
            credential_id: c.credential_id || "",
            drive_url: c.drive_url,
            file_type: c.file_type || "PDF",
          };
        });

    const services: ServiceItem[] = useLocal(servicesRes)
      ? SERVICES_DATA
      : (servicesRes.data ?? []).map((s: Row) => ({
          code: s.code,
          title: s.title,
          description: s.description,
          tags: s.tags || [],
        }));

    const socials: SocialItem[] = useLocal(socialRes)
      ? SOCIALS_DATA
      : (socialRes.data ?? []).map((s: Row) => ({
          name: s.name,
          handle: s.handle,
          url: s.url,
          category: s.category || "",
        }));

    const allFailed = [profileRes, servicesRes, projectsRes, expRes, certRes, socialRes].every(
      (r) => r.error
    );

    return {
      profile: mapProfile(profileRes.error ? null : profileRes.data),
      services,
      projects,
      experiences,
      certificates,
      socials,
      guestbook: guestRes.error ? [] : (guestRes.data ?? []),
      dataSource: allFailed ? "local-seed" : "supabase",
    };
  } catch {
    return LOCAL_DATA;
  }
}

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <PortfolioClient
      profile={data.profile}
      services={data.services}
      guestbook={data.guestbook}
      initialProjects={data.projects}
      initialExperiences={data.experiences}
      initialCertificates={data.certificates}
      socials={data.socials}
      dataSource={data.dataSource}
    />
  );
}
