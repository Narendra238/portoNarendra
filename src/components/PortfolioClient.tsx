"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Send,
  Sparkles,
  Terminal,
  User,
  X,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  ProfileItem,
  ServiceItem,
  GuestbookItem,
  ProjectItem,
  ExperienceItem,
  CertificateItem,
  SocialItem,
} from "@/data/portfolio";

interface PortfolioClientProps {
  profile: ProfileItem;
  services: ServiceItem[];
  guestbook: GuestbookItem[];
  initialProjects: ProjectItem[];
  initialExperiences: ExperienceItem[];
  initialCertificates: CertificateItem[];
  socials: SocialItem[];
  dataSource: "supabase" | "local-seed";
}

export default function PortfolioClient({
  profile,
  services,
  guestbook,
  initialProjects,
  initialExperiences,
  initialCertificates,
  socials,
  dataSource,
}: PortfolioClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [activeRightTab, setActiveRightTab] = useState<"certificates" | "experiences">("certificates");
  const [expFilter, setExpFilter] = useState<"all" | "work" | "asprak" | "organization">("all");
  const [bioLang, setBioLang] = useState<"id" | "en">("id");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [showInGuestbook, setShowInGuestbook] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "info" | "error";
    text: string;
  } | null>(null);

  const categories = [
    "ALL",
    ...Array.from(new Set(initialProjects.map((p) => p.category).filter(Boolean))),
  ];

  const aspraksCount = initialExperiences.filter((e) => e.type === "asprak").length;
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${profile.mapLng - 0.0175}%2C${
    profile.mapLat - 0.02
  }%2C${profile.mapLng + 0.0175}%2C${profile.mapLat + 0.02}&layer=mapnik&marker=${profile.mapLat}%2C${
    profile.mapLng
  }`;

  const filteredProjects =
    selectedCategory === "ALL"
      ? initialProjects
      : initialProjects.filter((p) => p.category === selectedCategory);

  const filteredExperiences =
    expFilter === "all"
      ? initialExperiences
      : initialExperiences.filter((e) => e.type === expFilter);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const ijazahMailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
    "Permohonan Akses Dokumen Ijazah - Muhammad Narendra Hawari"
  )}&body=${encodeURIComponent(
    "Halo Muhammad Narendra Hawari,\n\nSaya bermaksud untuk meminta izin dan akses resmi ke dokumen Ijazah / Transkrip Akademik S1 Informatika Universitas Ahmad Dahlan Anda untuk keperluan verifikasi berkas / rekrutmen:\n\n- Nama Pemohon / Instansi:\n- Posisi / Keperluan:\n- Kontak Balasan:\n\nTerima kasih."
  )}`;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMessage.trim()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase.from("contact_messages").insert([
          {
            name: contactName.trim() || "Website Visitor",
            email: contactEmail.trim(),
            subject: "Portfolio Website Inquiry",
            message: contactMessage.trim(),
          },
        ]);

        if (error) throw error;

        // Opsional: pengunjung minta pesannya tampil di Buku Tamu (menunggu persetujuan admin)
        if (showInGuestbook) {
          const { error: guestError } = await supabase.from("guestbook").insert([
            {
              name: (contactName.trim() || "Pengunjung").slice(0, 80),
              message: contactMessage.trim().slice(0, 500),
            },
          ]);
          if (guestError) throw guestError;
        }

        setSubmitStatus({
          type: "success",
          text: showInGuestbook
            ? "Pesan terkirim! Pesan buku tamu kamu akan tampil setelah disetujui admin. Terima kasih!"
            : "Pesan berhasil terkirim! Terima kasih telah menghubungi Narendra.",
        });
        setShowInGuestbook(false);
        setContactName("");
        setContactEmail("");
        setContactMessage("");
      } else {
        // Fallback: open pre-filled email client and notify user
        const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
          `[Portfolio Inquiry] dari ${contactName || contactEmail}`
        )}&body=${encodeURIComponent(
          `Halo Narendra,\n\n${contactMessage}\n\n---\nPengirim: ${contactName || "-"}\nEmail: ${contactEmail}`
        )}`;
        window.open(mailtoUrl, "_blank");
        setSubmitStatus({
          type: "info",
          text: "Membuka aplikasi Email kamu (isi NEXT_PUBLIC_SUPABASE_URL di .env.local untuk simpan langsung ke tabel Supabase).",
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengirim pesan";
      setSubmitStatus({
        type: "error",
        text: `Catatan: ${msg}. Silakan hubungi langsung melalui email ${profile.email}.`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-4 px-3 sm:py-8 sm:px-6 lg:px-10 text-neutral-900">
      {/* Top Concept & Color Bar Indicator */}
      <div className="max-w-6xl mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-neutral-600 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00D800] animate-pulse border border-neutral-900" />
          <span className="font-semibold text-neutral-900">WIREFRAME CONCEPT EDITION</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">
            DB:{" "}
            {dataSource === "supabase" ? (
              <span className="text-[#2CBC2C] font-bold">Supabase Connected</span>
            ) : (
              <span className="text-neutral-700 font-semibold">Supabase Ready (Seed Active)</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 inline-block bg-[#2CBC2C] border border-neutral-900" />
            #2CBC2C
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 inline-block bg-[#00D800] border border-neutral-900" />
            #00D800
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 inline-block bg-[#F5F5F5] border border-neutral-900" />
            #F5F5F5
          </span>
        </div>
      </div>

      {/* ======================================================================= */}
      {/* MAIN WIREFRAME SHEET CONTAINER (Matches Uploaded Wireframe Blueprint)   */}
      {/* ======================================================================= */}
      <main className="max-w-6xl mx-auto bg-[#F5F5F5] border-2 border-neutral-900 shadow-[8px_8px_0px_0px_#141414] divide-y-2 divide-neutral-900">
        {/* ------------------------------------------------------------------- */}
        {/* ROW 1: HEADER / NAVBAR (LOGO | ABOUT SERVICES PROJECTS | [CONTACT]) */}
        {/* ------------------------------------------------------------------- */}
        <header className="px-5 py-4 sm:px-8 sm:py-5 flex items-center justify-between bg-[#F5F5F5] sticky top-0 z-40 border-b-2 border-neutral-900">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-[#2CBC2C] group-hover:bg-[#00D800] transition-colors border-2 border-neutral-900 flex items-center justify-center font-black text-white group-hover:text-neutral-950 text-sm tracking-tighter shadow-[2px_2px_0px_0px_#141414]">
              MNH
            </div>
            <div>
              <span className="font-black text-lg sm:text-xl tracking-tight block leading-none">
                {profile.shortName}
              </span>
              <span className="text-[11px] font-mono text-neutral-600 block mt-0.5">
                INFORMATICS • DATA & AI
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-xs font-bold tracking-wider uppercase">
            <a href="#about" className="hover:text-[#2CBC2C] transition-colors">
              ABOUT
            </a>
            <a href="#services" className="hover:text-[#2CBC2C] transition-colors">
              SERVICES
            </a>
            <a href="#projects" className="hover:text-[#2CBC2C] transition-colors">
              PROJECTS ({initialProjects.length})
            </a>
            <a href="#credentials" className="hover:text-[#2CBC2C] transition-colors">
              CERTIFICATES ({initialCertificates.length})
            </a>
            <a href="#contact" className="hover:text-[#2CBC2C] transition-colors">
              CONTACT
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="#contact"
              className="px-5 py-2.5 bg-[#2CBC2C] hover:bg-[#00D800] text-white hover:text-neutral-950 font-black text-xs uppercase tracking-wider border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
            >
              CONTACT
            </a>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 border-2 border-neutral-900 bg-white hover:bg-[#00D800] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white px-6 py-4 space-y-3 border-b-2 border-neutral-900 text-sm font-bold uppercase tracking-wider">
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#2CBC2C]"
            >
              ABOUT
            </a>
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#2CBC2C]"
            >
              SERVICES
            </a>
            <a
              href="#projects"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#2CBC2C]"
            >
              PROJECTS ({initialProjects.length})
            </a>
            <a
              href="#credentials"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 hover:text-[#2CBC2C]"
            >
              CERTIFICATES & ASPRAK ({initialCertificates.length})
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-block w-full text-center py-2.5 bg-[#2CBC2C] text-white border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414]"
            >
              CONTACT US
            </a>
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* ROW 2: HERO SECTION (Centered HEADLINE, Subtitle, [GET STARTED])    */}
        {/* ------------------------------------------------------------------- */}
        <section className="px-5 py-12 sm:px-12 sm:py-16 lg:py-20 text-center bg-[#F5F5F5] relative overflow-hidden">
          {/* Top Pill Badge */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 mb-6 bg-white border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#2CBC2C] text-xs font-mono font-bold">
            <span className="px-1.5 py-0.5 bg-[#00D800] text-neutral-950 font-black">
              S.Kom.
            </span>
            <span>BACHELOR OF INFORMATICS UAD • GPA {profile.gpa}</span>
            <span className="hidden sm:inline text-[#2CBC2C]">•</span>
            <span className="hidden sm:inline text-[#2CBC2C]">YOGYAKARTA, ID</span>
          </div>

          {/* HEADLINE */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight uppercase text-neutral-900 max-w-4xl mx-auto leading-[1.08]">
            {profile.name}
          </h1>

          {/* Role Sub-headline */}
          <p className="mt-3 text-sm sm:text-base font-mono font-bold uppercase tracking-widest text-[#2CBC2C]">
            {profile.title}
          </p>

          {/* Language Switcher for Summary */}
          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setBioLang("id")}
              className={`px-2.5 py-0.5 text-[11px] font-mono font-bold border border-neutral-900 transition-colors ${
                bioLang === "id"
                  ? "bg-[#2CBC2C] text-white"
                  : "bg-white text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              ID • Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => setBioLang("en")}
              className={`px-2.5 py-0.5 text-[11px] font-mono font-bold border border-neutral-900 transition-colors ${
                bioLang === "en"
                  ? "bg-[#2CBC2C] text-white"
                  : "bg-white text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              EN • CV Summary
            </button>
          </div>

          {/* Subtitle / Bio paragraph */}
          <p className="mt-4 text-sm sm:text-base text-neutral-700 max-w-2xl mx-auto leading-relaxed">
            {bioLang === "id" ? profile.summary : profile.summaryEn}
          </p>

          {/* [GET STARTED] & Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#projects"
              className="px-7 py-3.5 bg-[#2CBC2C] hover:bg-[#00D800] text-white hover:text-neutral-950 font-black text-xs sm:text-sm uppercase tracking-wider border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center gap-2"
            >
              <span>GET STARTED • EXPLORE PROJECTS</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            {profile.sklUrl && (
              <a
                href={profile.sklUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 bg-white hover:bg-[#00D800]/20 text-neutral-900 font-black text-xs sm:text-sm uppercase tracking-wider border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] transition-all inline-flex items-center gap-2"
              >
                <FileText className="w-4 h-4 text-[#2CBC2C]" />
                <span>LIHAT SKL (IPK {profile.gpa})</span>
              </a>
            )}
          </div>

          {/* Quick Key Metrics Bar */}
          <div className="mt-12 max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 border-2 border-neutral-900 bg-white divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-neutral-900 shadow-[4px_4px_0px_0px_#2CBC2C]">
            <div className="p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-black text-[#2CBC2C]">{profile.gpa}</div>
              <div className="text-[11px] font-mono uppercase text-neutral-600 mt-0.5">
                IPK S1 Informatika UAD
              </div>
            </div>
            <div className="p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-black text-neutral-900">
                {initialProjects.length} Repos
              </div>
              <div className="text-[11px] font-mono uppercase text-neutral-600 mt-0.5">
                AI, Laravel, Next.js & Python
              </div>
            </div>
            <div className="p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-black text-[#2CBC2C]">{aspraksCount} Matkul</div>
              <div className="text-[11px] font-mono uppercase text-neutral-600 mt-0.5">
                Asisten Praktikum Lab UAD
              </div>
            </div>
            <div className="p-3.5 text-center">
              <div className="text-xl sm:text-2xl font-black text-neutral-900">{initialCertificates.length} Dokumen</div>
              <div className="text-[11px] font-mono uppercase text-neutral-600 mt-0.5">
                Sertifikat, HKI & Publikasi
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------- */}
        {/* ROW 3: OUR SERVICES & FEATURED PROJECTS (3-Column Wireframe Grid)   */}
        {/* ------------------------------------------------------------------- */}
        <section id="services" className="px-5 py-10 sm:px-10 sm:py-14 bg-[#F5F5F5]">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="px-2.5 py-1 bg-[#00D800] border border-neutral-900 text-[11px] font-mono font-black uppercase">
              CORE CAPABILITIES
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight">
              OUR SERVICES & SPECIALIZATIONS
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-neutral-600">
              Kombinasi keahlian Data Science, kecerdasan buatan (LLM), dan rekayasa perangkat lunak Full-Stack.
            </p>
          </div>

          {/* 3-Column Wireframe Cards for Services */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((srv) => (
              <div
                key={srv.code}
                className="bg-white border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] flex flex-col justify-between p-5 hover:border-[#2CBC2C] transition-colors"
              >
                <div>
                  {/* Wireframe X-Box style visual header */}
                  <div className="h-28 border-2 border-neutral-900 bg-[#F5F5F5] relative flex flex-col items-center justify-center p-4 mb-4 overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-15 pointer-events-none"
                      style={{
                        backgroundImage:
                          "linear-gradient(to bottom right, transparent calc(50% - 1px), #141414, transparent calc(50% + 1px)), linear-gradient(to top right, transparent calc(50% - 1px), #141414, transparent calc(50% + 1px))",
                      }}
                    />
                    <span className="relative z-10 px-2.5 py-0.5 bg-[#2CBC2C] text-white font-mono text-xs font-bold border border-neutral-900">
                      {srv.code}
                    </span>
                    <span className="relative z-10 mt-1.5 font-black text-sm text-center uppercase tracking-tight">
                      {srv.title}
                    </span>
                  </div>

                  {/* Wireframe description lines */}
                  <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t-2 border-dashed border-neutral-300 flex flex-wrap gap-1.5">
                  {srv.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-[#F5F5F5] border border-neutral-900"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* --------------------------------------------------------------- */}
          {/* ALL 8 GITHUB PROJECTS IN THE 3-COLUMN WIREFRAME GRID            */}
          {/* --------------------------------------------------------------- */}
          <div id="projects" className="mt-14 pt-10 border-t-2 border-neutral-900">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#2CBC2C] text-white border border-neutral-900 text-[11px] font-mono font-bold uppercase">
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>GITHUB REPOSITORY SHOWCASE</span>
                </div>
                <h3 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  FEATURED PROJECTS ({filteredProjects.length})
                </h3>
              </div>

              {/* Category Filter Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-mono font-bold uppercase border-2 border-neutral-900 transition-all ${
                      selectedCategory === cat
                        ? "bg-[#00D800] text-neutral-950 shadow-[2px_2px_0px_0px_#141414]"
                        : "bg-white text-neutral-800 hover:bg-[#2CBC2C]/15"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* 3-Column Project Cards matching Wireframe [XBox + Lines] */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, idx) => (
                <article
                  key={project.id}
                  className="bg-white border-2 border-neutral-900 shadow-[5px_5px_0px_0px_#141414] hover:shadow-[5px_5px_0px_0px_#2CBC2C] transition-all flex flex-col justify-between"
                >
                  <div className="p-5">
                    {/* Wireframe Image/Preview Box on Top */}
                    <div className="h-36 border-2 border-neutral-900 bg-[#F5F5F5] relative p-3.5 flex flex-col justify-between overflow-hidden group">
                      {/* Gambar / screenshot project (opsional, diunggah lewat admin) */}
                      {project.image_url && (
                        <Image
                          src={project.image_url}
                          alt={project.title}
                          fill
                          sizes="(min-width: 1024px) 33vw, 100vw"
                          className="object-cover opacity-50"
                        />
                      )}

                      {/* Architectural Diagonal Wireframe Cross Lines */}
                      <div
                        className="absolute inset-0 opacity-10 pointer-events-none"
                        style={{
                          backgroundImage:
                            "linear-gradient(to bottom right, transparent calc(50% - 1px), #141414, transparent calc(50% + 1px)), linear-gradient(to top right, transparent calc(50% - 1px), #141414, transparent calc(50% + 1px))",
                        }}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 bg-neutral-900 text-[#00D800] font-mono text-[10px] font-bold uppercase">
                          0{idx + 1} • {project.category}
                        </span>
                        {project.is_private ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 border border-neutral-900 text-neutral-900 font-mono text-[10px] font-bold">
                            <Lock className="w-3 h-3" /> PRIVATE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#00D800] border border-neutral-900 text-neutral-950 font-mono text-[10px] font-black">
                            PUBLIC • {project.year}
                          </span>
                        )}
                      </div>

                      {/* Center technical pipeline preview */}
                      <div className="relative z-10 my-auto bg-white/95 border border-neutral-900 px-2.5 py-1.5 font-mono text-[11px] text-neutral-800 shadow-[2px_2px_0px_0px_#2CBC2C]">
                        <span className="text-[#2CBC2C] font-bold">$</span> {project.code_preview}
                      </div>

                      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-neutral-600">
                        <span className="truncate font-semibold">{project.highlight}</span>
                      </div>
                    </div>

                    {/* Title & Description Lines below Box (Matches Wireframe) */}
                    <h4 className="mt-4 font-black text-base sm:text-lg leading-snug text-neutral-900">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-xs sm:text-sm text-neutral-700 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Tech Stack & GitHub Footer */}
                  <div className="px-5 pb-5 pt-3 border-t-2 border-neutral-900 bg-[#F5F5F5]/60">
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 text-[10px] font-mono font-bold bg-white border border-neutral-900 text-neutral-800"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-2.5 px-4 border-2 border-neutral-900 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                        project.is_private
                          ? "bg-neutral-200 text-neutral-700 hover:bg-neutral-300"
                          : "bg-[#2CBC2C] hover:bg-[#00D800] text-white hover:text-neutral-950 shadow-[3px_3px_0px_0px_#141414]"
                      }`}
                    >
                      <Github className="w-4 h-4" />
                      <span>
                        {project.is_private
                          ? "GitHub Repo (Private Access)"
                          : "Lihat Source Code di GitHub"}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------- */}
        {/* ROW 4: 2-COLUMN SPLIT GRID 1                                        */}
        {/* Left: Portrait Photo Box + Education/Thesis/BDI Kemenperin          */}
        {/* Right: Certificates (10 Google Drive) & Teaching Assistant Timeline */}
        {/* ------------------------------------------------------------------- */}
        <section
          id="credentials"
          className="grid grid-cols-1 lg:grid-cols-12 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-neutral-900 bg-[#F5F5F5]"
        >
          {/* LEFT CELL: Framed Square Image + Profile & Academic Highlights */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#F5F5F5]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#2CBC2C] text-white border border-neutral-900 text-[11px] font-mono font-bold uppercase mb-4">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>ACADEMIC & GOVTECH PROFILE</span>
              </div>

              {/* Wireframe Layout: Square Photo on Left + Text Lines Beside It */}
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-36 h-44 sm:w-40 sm:h-48 shrink-0 border-2 border-neutral-900 bg-white shadow-[4px_4px_0px_0px_#2CBC2C] relative overflow-hidden">
                  <Image
                    src={profile.photoUrl || "/profile.jpg"}
                    alt={profile.name}
                    fill
                    sizes="160px"
                    className="object-cover object-top"
                    priority
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-neutral-900/90 text-[#00D800] text-[10px] font-mono font-bold text-center py-0.5">
                    NIM {profile.nim}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg sm:text-xl font-black uppercase leading-tight">
                    {profile.university}
                  </h3>
                  <div className="inline-block px-2 py-0.5 bg-[#00D800] border border-neutral-900 font-mono text-xs font-black">
                    {profile.degree} • GPA {profile.gpa}
                  </div>
                  <p className="text-xs font-mono text-neutral-600">{profile.period}</p>
                  <p className="text-xs text-neutral-700 leading-relaxed">{profile.academicFocus}</p>
                </div>
              </div>

              {/* Thesis & MSIB Cards */}
              <div className="mt-6 space-y-3">
                <div className="p-3.5 bg-white border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414]">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#2CBC2C]">
                    UNDERGRADUATE THESIS (SKRIPSI S1)
                  </div>
                  <p className="mt-1 text-xs sm:text-sm font-bold text-neutral-900 leading-snug">
                    &ldquo;{profile.thesis}&rdquo;
                  </p>
                </div>

                <div className="p-3.5 bg-white border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414]">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#2CBC2C]">
                    MSIB BATCH 7 REPORT (KAMPUS MERDEKA • CELERATES)
                  </div>
                  <p className="mt-1 text-xs sm:text-sm font-bold text-neutral-900 leading-snug">
                    &ldquo;{profile.msibReport}&rdquo;
                  </p>
                </div>

                <div className="p-3.5 bg-white border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#2CBC2C]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#2CBC2C]">
                      {profile.currentRoleLabel}
                    </span>
                    <span className="px-1.5 py-0.5 bg-[#00D800] text-neutral-950 font-mono text-[10px] font-black">
                      ACTIVE
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm font-black text-neutral-900">
                    {profile.currentRoleTitle}
                  </p>
                  <p className="mt-1 text-xs text-neutral-700">{profile.currentRoleDesc}</p>
                </div>
              </div>
            </div>

            {/* Bottom Verification Note */}
            <div className="mt-6 pt-4 border-t-2 border-dashed border-neutral-400 flex items-center justify-between text-xs font-mono">
              <span>VERIFIED CREDENTIALS</span>
              <a
                href={ijazahMailtoUrl}
                className="font-bold text-[#2CBC2C] hover:underline inline-flex items-center gap-1.5"
                title="Kirim email permohonan akses dokumen Ijazah"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Ijazah (Request Akses)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* RIGHT CELL: Text Lines + Square Action Badge (Certificates & Experiences) */}
          <div className="lg:col-span-7 p-6 sm:p-8 bg-[#F5F5F5] flex flex-col justify-between">
            <div>
              {/* Mode Switcher Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-neutral-900">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveRightTab("certificates")}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-wider border-2 border-neutral-900 transition-all flex items-center gap-1.5 ${
                      activeRightTab === "certificates"
                        ? "bg-[#2CBC2C] text-white shadow-[3px_3px_0px_0px_#141414]"
                        : "bg-white text-neutral-800 hover:bg-[#00D800]/20"
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span>SERTIFIKAT & SK ASPRAK ({initialCertificates.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveRightTab("experiences")}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-wider border-2 border-neutral-900 transition-all flex items-center gap-1.5 ${
                      activeRightTab === "experiences"
                        ? "bg-[#2CBC2C] text-white shadow-[3px_3px_0px_0px_#141414]"
                        : "bg-white text-neutral-800 hover:bg-[#00D800]/20"
                    }`}
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>WORK & ASPRAK ({initialExperiences.length})</span>
                  </button>
                </div>

                <span className="text-[11px] font-mono text-neutral-600">
                  Klik dokumen untuk buka Google Drive
                </span>
              </div>

              {/* TAB 1: CERTIFICATES & SK ASISTEN PRAKTIKUM (Matches Wireframe Lines + Right Square Box) */}
              {activeRightTab === "certificates" && (
                <div className="mt-5 space-y-3 max-h-[540px] overflow-y-auto pr-1">
                  {initialCertificates.map((cert) => (
                    <a
                      key={cert.id}
                      href={cert.drive_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block bg-white border-2 border-neutral-900 p-3.5 shadow-[3px_3px_0px_0px_#141414] hover:shadow-[3px_3px_0px_0px_#2CBC2C] hover:border-[#2CBC2C] transition-all"
                    >
                      <div className="flex items-center justify-between gap-4">
                        {/* Left Text Lines (as in Wireframe) */}
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 bg-[#00D800] border border-neutral-900 text-[10px] font-mono font-black uppercase">
                              {cert.category}
                            </span>
                            <span className="text-[11px] font-mono font-bold text-neutral-500">
                              {cert.year} • {cert.credential_id}
                            </span>
                          </div>
                          <h4 className="font-black text-sm sm:text-base text-neutral-900 group-hover:text-[#2CBC2C] transition-colors truncate">
                            {cert.title}
                          </h4>
                          <p className="text-xs text-neutral-600 truncate">{cert.issuer}</p>
                        </div>

                        {/* Right Square Badge (Matches Wireframe Square Box on Right!) */}
                        <div className="w-12 h-12 shrink-0 border-2 border-neutral-900 bg-[#F5F5F5] group-hover:bg-[#00D800] transition-colors flex flex-col items-center justify-center">
                          <span className="text-[10px] font-mono font-black">{cert.file_type}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {/* TAB 2: WORK, TEACHING ASSISTANT & ORGANIZATIONAL EXPERIENCES */}
              {activeRightTab === "experiences" && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(
                      [
                        { key: "all", label: `Semua (${initialExperiences.length})` },
                        { key: "work", label: "Work & Intern" },
                        { key: "asprak", label: `Asisten Praktikum (${aspraksCount})` },
                        { key: "organization", label: "Leader / Organisasi" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setExpFilter(f.key)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-bold uppercase border border-neutral-900 ${
                          expFilter === f.key
                            ? "bg-[#00D800] text-neutral-950"
                            : "bg-white text-neutral-700"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 max-h-[490px] overflow-y-auto pr-1">
                    {filteredExperiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="bg-white border-2 border-neutral-900 p-4 shadow-[3px_3px_0px_0px_#141414]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <span className="px-2 py-0.5 bg-[#2CBC2C] text-white font-mono text-[10px] font-bold uppercase">
                              {exp.period}
                            </span>
                            <h4 className="mt-1.5 font-black text-sm sm:text-base text-neutral-900">
                              {exp.role}
                            </h4>
                            <p className="text-xs font-semibold text-neutral-600">
                              {exp.organization} • {exp.location}
                            </p>
                          </div>

                          {exp.certificate_url && (
                            <a
                              href={exp.certificate_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 bg-[#00D800] hover:bg-[#2CBC2C] text-neutral-950 hover:text-white border border-neutral-900 font-mono text-[10px] font-black uppercase inline-flex items-center gap-1 transition-colors"
                            >
                              <span>SK / Sertifikat</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <ul className="mt-2.5 space-y-1 text-xs text-neutral-700 list-disc list-inside">
                          {exp.description.map((item, i) => (
                            <li key={i} className="leading-relaxed">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------- */}
        {/* ROW 5: 2-COLUMN SPLIT GRID 2                                        */}
        {/* Left: ABOUT US & 7 SOCIAL MEDIA CHANNELS                            */}
        {/* Right: LOCATION MAP & PIN (Kota Yogyakarta)                         */}
        {/* ------------------------------------------------------------------- */}
        <section
          id="about"
          className="grid grid-cols-1 lg:grid-cols-12 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-neutral-900 bg-[#F5F5F5]"
        >
          {/* LEFT CELL: ABOUT US & SOCIAL MEDIA ECOSYSTEM */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-1 bg-[#00D800] border border-neutral-900 text-[11px] font-mono font-black uppercase">
                ABOUT ME & CONNECT
              </span>
              <h2 className="mt-2 text-2xl font-black uppercase tracking-tight">
                ABOUT & SOCIAL ECOSYSTEM
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-neutral-700 leading-relaxed">
                Selain mengembangkan sistem AI, analisis data, dan aplikasi web di{" "}
                <strong>Yogyakarta</strong>, saya aktif berkolaborasi dalam riset akademik,
                mengajar di Laboratorium Informatika UAD, serta berbagi aktivitas olahraga &
                konten kreatif.
              </p>

              {/* 7 Social Media Channels Grid */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {socials.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-3 bg-white border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414] hover:bg-[#00D800] transition-all flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-[10px] font-mono uppercase text-neutral-500 group-hover:text-neutral-900 font-bold">
                        {soc.name} • {soc.category}
                      </div>
                      <div className="font-black text-xs sm:text-sm text-neutral-900 truncate">
                        {soc.handle}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-[#2CBC2C] group-hover:text-neutral-950" />
                  </a>
                ))}

                {/* Copy Email Button */}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-3 bg-[#2CBC2C] hover:bg-[#00D800] text-white hover:text-neutral-950 border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414] transition-all flex items-center justify-between text-left"
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase font-bold opacity-90">
                      QUICK COPY EMAIL
                    </div>
                    <div className="font-black text-xs sm:text-sm">
                      {copiedEmail ? "✓ Email Tersalin!" : "Salin Alamat Email"}
                    </div>
                  </div>
                  <Copy className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT CELL: MAP & LOCATION PIN (Matches Wireframe Map Box!) */}
          <div className="lg:col-span-6 p-6 sm:p-8 bg-[#F5F5F5] flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <span className="px-2.5 py-0.5 bg-[#2CBC2C] text-white border border-neutral-900 text-[10px] font-mono font-bold uppercase">
                  BASE LOCATION
                </span>
                <h3 className="mt-1 text-lg font-black uppercase">
                  {profile.location}
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-neutral-600">
                {profile.coordinates}
              </span>
            </div>

            {/* Architectural Wireframe Map Visual + Embedded Interactive Map */}
            <div className="relative h-64 sm:h-72 border-2 border-neutral-900 bg-white shadow-[4px_4px_0px_0px_#141414] overflow-hidden">
              <iframe
                title={`Lokasi ${profile.name} - ${profile.location}`}
                src={mapSrc}
                className="w-full h-full grayscale contrast-125 opacity-85"
                loading="lazy"
              />

              {/* Floating Wireframe Pin Badge Overlay */}
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 border-2 border-neutral-900 p-3 shadow-[3px_3px_0px_0px_#2CBC2C] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-[#00D800] border-2 border-neutral-900 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-neutral-950" />
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase">
                      {profile.location}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-600">
                      Available for Onsite, Hybrid & Remote Collaboration
                    </div>
                  </div>
                </div>
                <a
                  href={`https://maps.google.com/?q=${profile.mapLat},${profile.mapLng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-[#2CBC2C] hover:bg-[#00D800] text-white hover:text-neutral-950 border border-neutral-900 font-mono text-[11px] font-bold uppercase shrink-0"
                >
                  Maps ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------- */}
        {/* ROW 6: CONTACT US (Matches Bottom Section of Wireframe)             */}
        {/* ------------------------------------------------------------------- */}
        <section id="contact" className="px-5 py-10 sm:px-10 sm:py-12 bg-[#F5F5F5]">
          <div className="max-w-3xl mx-auto text-center">
            <span className="px-2.5 py-1 bg-[#2CBC2C] text-white border border-neutral-900 text-[11px] font-mono font-bold uppercase">
              SUPABASE DIRECT INBOX
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight">
              CONTACT US
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-600">
              Tertarik berdiskusi tentang Data Science, proyek AI/LLM, atau pengembangan Web?
              Kirim pesan langsung di bawah ini atau hubungi{" "}
              <a
                href={`mailto:${profile.email}`}
                className="font-bold text-[#2CBC2C] underline"
              >
                {profile.email}
              </a>{" "}
              ({profile.phone}).
            </p>

            {/* Wireframe Contact Form Layout: Inputs + [SEND] Button */}
            <form onSubmit={handleContactSubmit} className="mt-6 space-y-3 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Nama Kamu / Perusahaan"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border-2 border-neutral-900 text-sm font-medium focus:outline-none focus:border-[#2CBC2C] shadow-[3px_3px_0px_0px_#141414]"
                />
                <input
                  type="email"
                  required
                  placeholder="Alamat Email Aktif *"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border-2 border-neutral-900 text-sm font-medium focus:outline-none focus:border-[#2CBC2C] shadow-[3px_3px_0px_0px_#141414]"
                />
              </div>

              {/* Wireframe Bottom Bar: Input Box on Left + [SEND] Button on Right */}
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  required
                  placeholder="Tulis pesan, tawaran kerja sama, atau diskusi proyek... *"
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="flex-1 px-4 py-3.5 bg-white border-2 border-neutral-900 text-sm font-medium focus:outline-none focus:border-[#2CBC2C] shadow-[3px_3px_0px_0px_#141414]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 bg-[#2CBC2C] hover:bg-[#00D800] disabled:opacity-50 text-white hover:text-neutral-950 font-black text-sm uppercase tracking-wider border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "SENDING..." : "SEND"}</span>
                </button>
              </div>

              {isSupabaseConfigured && (
                <label className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showInGuestbook}
                    onChange={(e) => setShowInGuestbook(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#2CBC2C]"
                  />
                  <span>
                    Tampilkan nama &amp; pesan saya di <strong>Buku Tamu</strong> (muncul setelah
                    disetujui admin, email tidak ditampilkan).
                  </span>
                </label>
              )}
            </form>

            {submitStatus && (
              <div
                className={`mt-4 p-3 border-2 border-neutral-900 text-xs font-mono font-bold ${
                  submitStatus.type === "success"
                    ? "bg-[#00D800] text-neutral-950"
                    : submitStatus.type === "info"
                    ? "bg-white text-neutral-900"
                    : "bg-amber-100 text-neutral-900"
                }`}
              >
                {submitStatus.text}
              </div>
            )}
          </div>
        </section>

        {/* ------------------------------------------------------------------- */}
        {/* GUESTBOOK: pesan pengunjung yang sudah disetujui admin               */}
        {/* ------------------------------------------------------------------- */}
        <section id="guestbook" className="px-5 py-10 sm:px-10 sm:py-12 bg-[#F5F5F5]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#00D800] border border-neutral-900 text-[11px] font-mono font-black uppercase">
                <BookOpen className="w-3.5 h-3.5" />
                GUESTBOOK
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight">
                BUKU TAMU
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-neutral-600">
                Pesan dari para pengunjung yang pernah mampir.
              </p>
            </div>

            {guestbook.length === 0 ? (
              <div className="mt-6 max-w-xl mx-auto p-5 bg-white border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] text-center text-sm text-neutral-600">
                Belum ada pesan. Jadilah yang pertama, centang opsi &ldquo;Tampilkan di Buku
                Tamu&rdquo; pada form Contact Us di atas.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {guestbook.map((entry) => (
                  <article
                    key={entry.id}
                    className="p-4 bg-white border-2 border-neutral-900 shadow-[4px_4px_0px_0px_#141414] hover:shadow-[4px_4px_0px_0px_#2CBC2C] transition-all flex flex-col justify-between"
                  >
                    <p className="text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap break-words">
                      &ldquo;{entry.message}&rdquo;
                    </p>
                    <div className="mt-3 pt-3 border-t-2 border-dashed border-neutral-300 flex items-center justify-between gap-2">
                      <span className="font-black text-xs uppercase truncate">{entry.name}</span>
                      <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                        {new Date(entry.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Jakarta",
                        })}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-6 text-center">
              <a
                href="#contact"
                className="inline-block px-5 py-2.5 bg-[#2CBC2C] hover:bg-[#00D800] text-white hover:text-neutral-950 font-black text-xs uppercase tracking-wider border-2 border-neutral-900 shadow-[3px_3px_0px_0px_#141414] transition-all"
              >
                Tinggalkan Pesan
              </a>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------- */}
        {/* FOOTER BAR                                                          */}
        {/* ------------------------------------------------------------------- */}
        <footer className="px-6 py-4 bg-neutral-900 text-[#F5F5F5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono">
          <div>
            © {new Date().getFullYear()} <strong>{profile.name}</strong> • Hosted Ready on{" "}
            <span className="text-[#00D800]">Vercel</span> +{" "}
            <span className="text-[#2CBC2C]">Supabase</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Narendra238"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00D800]"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/muhammad-narendra-hawari/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00D800]"
            >
              LinkedIn
            </a>
            <a
              href="https://www.strava.com/athletes/89808178"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00D800]"
            >
              Strava
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
