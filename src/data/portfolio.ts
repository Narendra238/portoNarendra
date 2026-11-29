export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  highlight: string;
  tech_stack: string[];
  github_url: string;
  live_url?: string;
  is_private: boolean;
  is_featured: boolean;
  year: string;
  code_preview: string;
  image_url?: string | null;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  type: "work" | "asprak" | "organization";
  description: string[];
  certificate_url?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  category: string;
  credential_id: string;
  drive_url: string;
  file_type: string;
}

export interface SocialItem {
  name: string;
  handle: string;
  url: string;
  category: string;
}

export interface ProfileItem {
  name: string;
  shortName: string;
  title: string;
  location: string;
  coordinates: string;
  mapLat: number;
  mapLng: number;
  phone: string;
  email: string;
  university: string;
  degree: string;
  period: string;
  gpa: string;
  nim: string;
  summary: string;
  summaryEn: string;
  academicFocus: string;
  thesis: string;
  msibReport: string;
  currentRoleLabel: string;
  currentRoleTitle: string;
  currentRoleDesc: string;
  sklUrl: string;
  photoUrl: string;
}

export interface ServiceItem {
  code: string;
  title: string;
  description: string;
  tags: string[];
}

export interface GuestbookItem {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

export const PROFILE_DATA: ProfileItem = {
  name: "MUHAMMAD NARENDRA HAWARI",
  shortName: "NARENDRA.238",
  title: "Data Scientist • AI/LLM Engineer • Full-Stack Web Developer",
  location: "Umbulharjo, Kota Yogyakarta, Daerah Istimewa Yogyakarta",
  coordinates: "7°48'51.8\"S 110°23'14.5\"E",
  phone: "+62-812-1561-5533",
  email: "muhammadnarendrahawari@gmail.com",
  university: "Universitas Ahmad Dahlan (UAD)",
  degree: "Bachelor of Informatics (S.Kom.)",
  period: "Sep 2022 – Jun 2026",
  gpa: "3.94 / 4.00",
  summary:
    "Lulusan S1 Informatika Universitas Ahmad Dahlan (IPK 3.94/4.00) dengan spesialisasi Data Science, Large Language Model (LLM), dan pengembangan web Full-Stack. Memiliki ketertarikan kuat pada sektor transportasi, rekayasa sistem, dan transformasi digital untuk meningkatkan efisiensi operasional berbasis data.",
  summaryEn:
    "I am an Informatics graduate specializing in data science with a strong interest in transportation and engineering. Passionate about leveraging data-driven insights and technology to solve real-world problems. Equipped with strong analytical and problem-solving skills, I am eager to contribute to innovative solutions that enhance efficiency, optimize operations, and support sustainability in the transportation sector.",
  thesis:
    "Development of a K-Means and Large Language Model-Based Chatbot for Business Owners at Hashsky Motor Rental Yogyakarta",
  msibReport:
    "Integrating K-Means and Gemini LLM for Coffee Shop Customer Segmentation",
  mapLat: -7.8144,
  mapLng: 110.3874,
  nim: "2200018238",
  academicFocus:
    "Fokus riset pada penerapan K-Means Clustering dan Large Language Model (Gemini LLM) untuk otomasi bisnis dan segmentasi pelanggan.",
  currentRoleLabel: "CURRENT ROLE • AUG 2026 - PRESENT",
  currentRoleTitle: "Intern Data Analyst — Balai Diklat Industri (BDI) Yogyakarta",
  currentRoleDesc:
    "Kementerian Perindustrian RI (Maganghub Kemenaker Batch 1): Data Evaluation, Laravel Developer (SIDIA Kemenperin), System QA (PNBP), & Audit Aset TI BMN.",
  sklUrl: "https://drive.google.com/file/d/1n5wUt-bFMEKpgcqa1V1iFBaSrfzuR-HV/view?usp=sharing",
  photoUrl: "/profile.jpg",
};

export const SERVICES_DATA = [
  {
    code: "SRV-01",
    title: "Data Science & AI / LLM Engineering",
    description:
      "Pengembangan sistem cerdas berbasis Machine Learning (K-Means Clustering, Predictive Analytics), integrasi Large Language Model (Gemini AI), OCR dokumen keuangan, dan Speech-to-Text.",
    tags: ["Python", "Gemini LLM", "Scikit-Learn", "Data Mining", "Streamlit"],
  },
  {
    code: "SRV-02",
    title: "Full-Stack Web & GovTech Systems",
    description:
      "Pembangunan aplikasi web modern skala institusi dan bisnis menggunakan ekosistem Next.js (TypeScript) serta Laravel + Filament dengan arsitektur database terstruktur.",
    tags: ["Next.js", "TypeScript", "Laravel 13", "Filament v5", "Supabase"],
  },
  {
    code: "SRV-03",
    title: "Data Analytics, QA & Visualization",
    description:
      "Evaluasi data, visualisasi dashboard interaktif, penjaminan mutu sistem (System QA & Documentation), serta audit inventaris aset TI dan jaringan pemerintahan.",
    tags: ["Data Visualization", "SQL", "System QA", "BMKG API", "Statistical Analysis"],
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: "proj-1",
    title: "SmartRental Invoice AI (KodeProgramSPARK)",
    slug: "smartrental-invoice-ai",
    category: "AI & Data Science",
    description:
      "Sistem pemrosesan dokumen keuangan berbasis Large Language Model (LLM) untuk digitalisasi bisnis penyewaan sepeda motor. Dikembangkan bersama Tim Binar Aurora di bawah bimbingan Muhammad Aziz, S.T., M.Cs., Ph.D. dan dipublikasikan pada UMS SPARK 2026.",
    highlight: "Publikasi Ilmiah UMS SPARK 2026",
    tech_stack: ["Python", "Large Language Model (LLM)", "Financial Document AI", "Data Science"],
    github_url: "https://github.com/Narendra238/KodeProgramSPARK",
    is_private: false,
    is_featured: true,
    year: "2026",
    code_preview: "LLM Invoice Extraction -> Structured JSON -> Rental Analytics",
  },
  {
    id: "proj-2",
    title: "Monev Presensi & Jurnal MagangHub",
    slug: "presensi-maganghub",
    category: "Full-Stack Web",
    description:
      "Sistem informasi monitoring & evaluasi (Monev) presensi serta jurnal harian peserta MagangHub Kemenaker di Balai Diklat Industri (BDI) Yogyakarta untuk memastikan kepatuhan pelaporan dan kelancaran administrasi.",
    highlight: "BDI Yogyakarta — Kemenperin RI",
    tech_stack: ["PHP 8.3", "Laravel 13", "Filament v5", "Tailwind CSS", "MySQL"],
    github_url: "https://github.com/Narendra238/presensi-maganghub",
    is_private: false,
    is_featured: true,
    year: "2026",
    code_preview: "Filament v5 Admin Panel • Attendance & Daily Journal Monitor",
  },
  {
    id: "proj-3",
    title: "Transkrip Wawancara Lokal & Multibahasa",
    slug: "transkrip-wawancara-gratis",
    category: "AI & Data Science",
    description:
      "Aplikasi desktop/lokal berbasis Python & Streamlit untuk mentranskripsikan rekaman wawancara video (.mp4) dan audio (.mp3) berdurasi hingga 3+ jam menjadi dokumen .docx dan .txt verbatim dalam Bahasa Indonesia, Inggris, Arab, Mandarin, Jerman, dan Spanyol.",
    highlight: "Support Video 3+ Jam & 6 Bahasa",
    tech_stack: ["Python", "Streamlit", "Speech-to-Text AI", "python-docx", "Audio Processing"],
    github_url: "https://github.com/Narendra238/transkrip_wawancara_gratis",
    is_private: false,
    is_featured: true,
    year: "2026",
    code_preview: "MP4/MP3 (500MB-3GB) -> Local Verbatim Transcription -> .DOCX",
  },
  {
    id: "proj-4",
    title: "Erudite Research Partner Web",
    slug: "erudite-web",
    category: "Full-Stack Web",
    description:
      "Platform web interaktif untuk Erudite Research Partner yang memfasilitasi Study Club online, jaringan 50+ Research Matters, serta katalog lebih dari 100 layanan pendampingan penelitian akademik.",
    highlight: "100+ Layanan Riset Terselesaikan",
    tech_stack: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    github_url: "https://github.com/Narendra238/erudite-web",
    is_private: false,
    is_featured: true,
    year: "2026",
    code_preview: "Next.js App Router • Interactive Study Club & Research Portal",
  },
  {
    id: "proj-5",
    title: "KostKita — Platform Manajemen Hunian Kost",
    slug: "kostkita",
    category: "Full-Stack Web",
    description:
      "Aplikasi web kolaboratif berbasis Laravel untuk manajemen kamar kost, pengelolaan profil penghuni (ProfileUsersKost), autentikasi multi-peran, serta panduan pengujian sistem terstruktur.",
    highlight: "Collaborative Laravel Application",
    tech_stack: ["Laravel", "PHP", "Blade", "MySQL", "PHPUnit"],
    github_url: "https://github.com/FarrasAja/KostKita",
    is_private: false,
    is_featured: true,
    year: "2025",
    code_preview: "Models: Kamar, ProfileUsersKost, User • Full Automated Tests",
  },
  {
    id: "proj-6",
    title: "Integrasi & Dashboard Cuaca BMKG",
    slug: "cuaca-bmkg",
    category: "Data & API",
    description:
      "Proyek integrasi data meteorologi dan prakiraan cuaca menggunakan layanan data BMKG untuk pengolahan serta visualisasi informasi cuaca secara terstruktur.",
    highlight: "Integrasi Open Data BMKG",
    tech_stack: ["Python", "BMKG Open Data API", "Data Parsing", "Visualization"],
    github_url: "https://github.com/Narendra238/cuacaBMKG",
    is_private: false,
    is_featured: true,
    year: "2026",
    code_preview: "BMKG Weather Endpoint -> Real-time Meteorology Parser",
  },
  {
    id: "proj-7",
    title: "Custom QR Code Generator with Center Logo",
    slug: "qr-code-generator",
    category: "Utility & Automation",
    description:
      "Generator QR Code interaktif berbasis Python yang menyematkan logo kustom secara presisi di bagian tengah dengan clear area proporsional, tingkat koreksi kesalahan tinggi (ERROR_CORRECT_H), dan manajemen variabel via .env.",
    highlight: "High Error Correction & Center Logo",
    tech_stack: ["Python", "Pillow (PIL)", "qrcode", "dotenv"],
    github_url: "https://github.com/Narendra238/QR-CODE",
    is_private: false,
    is_featured: true,
    year: "2026",
    code_preview: "ERROR_CORRECT_H (30% Tolerance) + Embedded Brand Logo",
  },
  {
    id: "proj-8",
    title: "Kalkulator Fisika SMA Komputasional",
    slug: "kalkulator-fisika-sma",
    category: "Utility & Automation",
    description:
      "Arsip karya awal pemrograman sejak bangku SMA yang baru di-push ke GitHub: kumpulan modul kalkulator Fisika meliputi Kinematika & Dinamika Gerak Lurus, Gravitasi Newton, Gerak Harmonik Sederhana, Gerak Melingkar, Momentum & Impuls, serta Usaha & Energi.",
    highlight: "Milestone Awal Belajar Pemrograman (SMA)",
    tech_stack: ["Python", "Computational Physics", "CLI Interactive"],
    github_url: "https://github.com/Narendra238/KalkulatorFisikaSmaNih",
    is_private: false,
    is_featured: true,
    year: "2023",
    code_preview: "8 Modul Fisika SMA • Kinematika, Gravitasi, Momentum & Energi",
  },
];

export const EXPERIENCES_DATA: ExperienceItem[] = [
  {
    id: "exp-bdi",
    role: "Intern Data Analyst — Maganghub Kemenaker 2026 Batch 1",
    organization: "Balai Diklat Industri (BDI) Yogyakarta — Kementerian Perindustrian RI",
    location: "Yogyakarta, Indonesia",
    period: "Agu 2026 – Sekarang",
    type: "work",
    description: [
      "Data Evaluation & Visualization Specialist untuk program pendidikan dan pelatihan industri nasional.",
      "Laravel Web Developer pada pengembangan aplikasi SIDIA Kemenperin serta sistem Monev Presensi MagangHub.",
      "System Quality Assurance & Documentation untuk PNBP Management System.",
      "Mengelola ekosistem Pemerintahan Digital (Pemdi), pemeliharaan aplikasi web utama, optimasi keamanan infrastruktur jaringan, serta audit inventaris aset TI Barang Milik Negara (BMN).",
    ],
  },
  {
    id: "exp-asprak-dm-ml",
    role: "Lab Teaching Assistant — Data Mining & Machine Learning",
    organization: "Laboratorium Informatika Universitas Ahmad Dahlan (UAD)",
    location: "Yogyakarta, Indonesia",
    period: "Sep 2025 – Jan 2026",
    type: "asprak",
    description: [
      "Membimbing praktikan dalam tahapan data mining, data preprocessing, dan pemilihan algoritma pemodelan.",
      "Mendampingi mahasiswa membangun model Machine Learning, pengujian (testing), serta evaluasi training dataset.",
    ],
    certificate_url: "https://drive.google.com/file/d/1PNKO9zZknuBv2o4uGngqHcpS_EYkWybQ/view?usp=sharing",
  },
  {
    id: "exp-asprak-pmob",
    role: "Lab Teaching Assistant — Mobile Programming",
    organization: "Laboratorium Informatika Universitas Ahmad Dahlan (UAD)",
    location: "Yogyakarta, Indonesia",
    period: "Sep 2025 – Jan 2026",
    type: "asprak",
    description: [
      "Membimbing mahasiswa dalam perancangan arsitektur dan pembuatan proyek aplikasi berbasis perangkat bergerak (Mobile Application).",
    ],
    certificate_url: "https://drive.google.com/file/d/1arQAqQ8LezuIrKG2vUfA24gw7F4Q8Bxa/view?usp=sharing",
  },
  {
    id: "exp-fkip",
    role: "Student Employment — Media & Documentation",
    organization: "Magister Manajemen Pendidikan (S2) — FKIP UAD",
    location: "Yogyakarta, Indonesia",
    period: "Sep 2024 – Sep 2025",
    type: "work",
    description: [
      "Merancang dan memproduksi konten kreatif feed media sosial program studi.",
      "Menulis dan mempublikasikan rilis berita kegiatan akademik.",
      "Mengelola dokumentasi acara dan penyusunan laporan rapat resmi.",
    ],
  },
  {
    id: "exp-asprak-stat",
    role: "Lab Teaching Assistant — Statistics Informatics",
    organization: "Laboratorium Informatika Universitas Ahmad Dahlan (UAD)",
    location: "Yogyakarta, Indonesia",
    period: "Sep 2024 – Jan 2025",
    type: "asprak",
    description: [
      "Membimbing mahasiswa dalam analisis statistika, pengolahan data, serta visualisasi baik dengan perhitungan manual maupun komputasional.",
    ],
    certificate_url: "https://drive.google.com/file/d/1hoEv4bCAA-G5qiIIEakzZHr-J9UT7s05/view?usp=sharing",
  },
  {
    id: "exp-asprak-alpro",
    role: "Lab Teaching Assistant — Algorithm Programming",
    organization: "Laboratorium Informatika Universitas Ahmad Dahlan (UAD)",
    location: "Yogyakarta, Indonesia",
    period: "Mar 2024 – Agu 2024",
    type: "asprak",
    description: [
      "Mendampingi dan mengevaluasi sesi praktikum Algoritma dan Pemrograman bagi mahasiswa Informatika.",
    ],
    certificate_url: "https://drive.google.com/file/d/1r9DL5CLFhICs7mgOZ2d9STwfb8dwvOlZ/view?usp=sharing",
  },
  {
    id: "exp-asprak-ddp",
    role: "Lab Teaching Assistant — Basic Programming",
    organization: "Laboratorium Informatika Universitas Ahmad Dahlan (UAD)",
    location: "Yogyakarta, Indonesia",
    period: "Sep 2023 – Feb 2024",
    type: "asprak",
    description: [
      "Membimbing mahasiswa tahun pertama dalam memahami logika dasar pemrograman dan penyelesaian kasus praktikum di laboratorium.",
    ],
    certificate_url: "https://drive.google.com/file/d/10TUF38EHKtdnNY5M0E-pxAi50O8WJq3_/view?usp=sharing",
  },
  {
    id: "exp-kkn",
    role: "Leader of KKN Team — KKN Reguler 145 VII.B.3",
    organization: "Universitas Ahmad Dahlan (Lembah Merapi Camp & Girikerto)",
    location: "Sleman, DI Yogyakarta",
    period: "Jul 2025 – Sep 2025",
    type: "organization",
    description: [
      "Memimpin tim KKN, menjalin komunikasi strategis dengan pemangku kepentingan wilayah, dan mengeksekusi proyek pengembangan di Lembah Merapi Camp.",
      "Menginisiasi kolaborasi kegiatan bersama SD Muhammadiyah Girikerto, TK ABA Nganggring, dan Merapi Valley.",
    ],
  },
  {
    id: "exp-kpum",
    role: "Leader of KPUM Informatika 2023",
    organization: "Komisi Pemilihan Umum Program Studi Informatika UAD",
    location: "Yogyakarta, Indonesia",
    period: "Nov 2023 – Feb 2024",
    type: "organization",
    description: [
      "Mengoordinasikan sosialisasi, debat kandidat, dan pelaksanaan pemilihan umum mahasiswa Informatika secara menyeluruh.",
      "Bertanggung jawab penuh atas tata kelola administrasi internal-eksternal serta pembinaan seluruh kepala divisi.",
    ],
  },
];

export const CERTIFICATES_DATA: CertificateItem[] = [
  {
    id: "cert-skl",
    title: "Surat Keterangan Lulus — Bachelor of Informatics (GPA 3.94/4.00)",
    issuer: "Universitas Ahmad Dahlan (UAD)",
    year: "2026",
    category: "Akademik & Publikasi",
    credential_id: "IPK 3.94 / 4.00 (Cum Laude)",
    drive_url: "https://drive.google.com/file/d/1n5wUt-bFMEKpgcqa1V1iFBaSrfzuR-HV/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-spark",
    title: "Sertifikat & LoA UMS SPARK 2026 — SmartRental Invoice AI (Binar Aurora)",
    issuer: "Universitas Muhammadiyah Surakarta (UMS SPARK 2026)",
    year: "2026",
    category: "Akademik & Publikasi",
    credential_id: "Tim Binar Aurora • LLM Financial Document Processing",
    drive_url: "https://drive.google.com/file/d/1Ohs04bPQ0iRKeQ9MfzuZFm0jwUfrMZIH/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-hki",
    title: "Sertifikat Hak Kekayaan Intelektual (HKI) — Video PkM Dakwah Digital Canva",
    issuer: "Kementerian Hukum RI (DJKI)",
    year: "2025",
    category: "HKI & Penghargaan",
    credential_id: "No. Pencatatan: EC002025089484",
    drive_url: "https://drive.google.com/file/d/1zUL8NXoc4W5WpCRbslhHq9Fyyz-H0pqM/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-most-active",
    title: "The Most Active Student — Studi Independen Batch 7: Data Science Basics",
    issuer: "Kampus Merdeka x PT Mitra Talenta Grup (Celerates)",
    year: "2024",
    category: "HKI & Penghargaan",
    credential_id: "Best Award MSIB Batch 7",
    drive_url: "https://drive.google.com/file/d/1REzwGkkoboUFfH0XxuKZJ8oUDq1xCJQN/view?usp=sharing",
    file_type: "JPG",
  },
  {
    id: "cert-genai",
    title: "Celerates Public Training: Generative AI",
    issuer: "PT Mitra Talenta Grup (Celerates)",
    year: "2025",
    category: "AI & Data Science",
    credential_id: "Public Training Generative AI",
    drive_url: "https://drive.google.com/file/d/1BxjjJYyQ8jZ2QmPlxVnUEO3VWACxjX9l/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-bnsp-ads",
    title: "Sertifikasi Kompetensi — Associate Data Science",
    issuer: "Badan Nasional Sertifikasi Profesi (BNSP) • LSP P1 UAD",
    year: "2026",
    category: "Sertifikasi Profesi",
    credential_id: "ADS20261030_10412097",
    drive_url: "https://drive.google.com/file/d/1cSBMtIR0U1pB1hBThc_ZthnnMhgyNbFj/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-asprak-dmml",
    title: "Sertifikat Asisten Praktikum — Data Mining & Machine Learning",
    issuer: "Laboratorium Informatika UAD",
    year: "2026",
    category: "Asisten Praktikum",
    credential_id: "2200018238 • Sem. Gasal 2025/2026",
    drive_url: "https://drive.google.com/file/d/1PNKO9zZknuBv2o4uGngqHcpS_EYkWybQ/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-asprak-pmob",
    title: "Sertifikat Asisten Praktikum — Pemrograman Mobile (PMob)",
    issuer: "Laboratorium Informatika UAD",
    year: "2026",
    category: "Asisten Praktikum",
    credential_id: "2200018238 • Sem. Gasal 2025/2026",
    drive_url: "https://drive.google.com/file/d/1arQAqQ8LezuIrKG2vUfA24gw7F4Q8Bxa/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-asprak-stat",
    title: "Sertifikat Asisten Praktikum — Statistika Informatika",
    issuer: "Laboratorium Informatika UAD",
    year: "2025",
    category: "Asisten Praktikum",
    credential_id: "2200018238 • Sem. Gasal 2024/2025",
    drive_url: "https://drive.google.com/file/d/1hoEv4bCAA-G5qiIIEakzZHr-J9UT7s05/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-asprak-alpro",
    title: "Sertifikat Asisten Praktikum — Algoritma Pemrograman (Alpro)",
    issuer: "Laboratorium Informatika UAD",
    year: "2024",
    category: "Asisten Praktikum",
    credential_id: "2200018238 • Sem. Genap 2023/2024",
    drive_url: "https://drive.google.com/file/d/1r9DL5CLFhICs7mgOZ2d9STwfb8dwvOlZ/view?usp=sharing",
    file_type: "PDF",
  },
  {
    id: "cert-asprak-daspro",
    title: "Sertifikat Asisten Praktikum — Dasar Pemrograman",
    issuer: "Laboratorium Informatika UAD",
    year: "2024",
    category: "Asisten Praktikum",
    credential_id: "2200018238 • Sem. Gasal 2023/2024",
    drive_url: "https://drive.google.com/file/d/10TUF38EHKtdnNY5M0E-pxAi50O8WJq3_/view?usp=sharing",
    file_type: "PDF",
  },
];

export const SOCIALS_DATA: SocialItem[] = [
  {
    name: "LinkedIn",
    handle: "muhammad-narendra-hawari",
    url: "https://www.linkedin.com/in/muhammad-narendra-hawari/",
    category: "Professional Network",
  },
  {
    name: "GitHub",
    handle: "Narendra238",
    url: "https://github.com/Narendra238",
    category: "Code Repository",
  },
  {
    name: "Instagram",
    handle: "@mnrndrhwr",
    url: "https://www.instagram.com/mnrndrhwr/",
    category: "Daily & Social",
  },
  {
    name: "Strava",
    handle: "Athlete #89808178",
    url: "https://www.strava.com/athletes/89808178",
    category: "Endurance & Activity",
  },
  {
    name: "YouTube",
    handle: "@masnarendro",
    url: "https://www.youtube.com/@masnarendro",
    category: "Video Channel",
  },
  {
    name: "Facebook",
    handle: "mas.narendro",
    url: "https://www.facebook.com/mas.narendro",
    category: "Community",
  },
  {
    name: "Email",
    handle: "muhammadnarendrahawari@gmail.com",
    url: "mailto:muhammadnarendrahawari@gmail.com",
    category: "Direct Inquiry",
  },
];
