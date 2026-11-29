-- ============================================================================
-- SUPABASE SCHEMA & SEED DATA: PORTFOLIO MUHAMMAD NARENDRA HAWARI
-- Jalankan script ini di SQL Editor Supabase Dashboard kamu
-- ============================================================================

-- 1. Tabel Projects
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  highlight TEXT,
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT,
  live_url TEXT,
  is_private BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT TRUE,
  year TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Experiences (Work, Teaching Assistant, Organization)
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  role TEXT NOT NULL,
  organization TEXT NOT NULL,
  location TEXT DEFAULT 'Yogyakarta, Indonesia',
  period TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('work', 'asprak', 'organization')),
  description TEXT[] NOT NULL DEFAULT '{}',
  certificate_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Certificates & Achievements
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  year TEXT NOT NULL,
  category TEXT NOT NULL,
  credential_id TEXT,
  drive_url TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Contact Messages (Untuk form Contact Us)
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Policies: Public Read Access untuk Projects, Experiences, Certificates
CREATE POLICY "Allow public read on projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Allow public read on experiences" ON public.experiences FOR SELECT USING (true);
CREATE POLICY "Allow public read on certificates" ON public.certificates FOR SELECT USING (true);

-- Policy: Public Insert Access untuk Contact Messages
CREATE POLICY "Allow public insert on contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- ============================================================================
-- SEED DATA: PROJECTS
-- ============================================================================
INSERT INTO public.projects (title, slug, category, description, highlight, tech_stack, github_url, is_private, is_featured, year, sort_order)
VALUES
  (
    'SmartRental Invoice AI (KodeProgramSPARK)',
    'smartrental-invoice-ai',
    'AI & Data Science',
    'Sistem pemrosesan dokumen keuangan berbasis Large Language Model (LLM) untuk digitalisasi bisnis penyewaan sepeda motor. Dikembangkan bersama Tim Binar Aurora dan dipresentasikan pada UMS SPARK 2026.',
    'Publikasi Ilmiah UMS SPARK 2026',
    ARRAY['Python', 'LLM / Gemini AI', 'OCR & Document AI', 'Data Science'],
    'https://github.com/Narendra238/KodeProgramSPARK',
    false,
    true,
    '2026',
    1
  ),
  (
    'Monev Presensi & Jurnal MagangHub',
    'presensi-maganghub',
    'Full-Stack Web',
    'Sistem informasi monitoring dan evaluasi (Monev) presensi serta jurnal harian peserta MagangHub Kemenaker di Balai Diklat Industri (BDI) Yogyakarta dengan antarmuka admin modern.',
    'BDI Yogyakarta - Kemenperin RI',
    ARRAY['PHP 8.3', 'Laravel 13', 'Filament v5', 'Tailwind CSS', 'MySQL'],
    'https://github.com/Narendra238/presensi-maganghub',
    false,
    true,
    '2026',
    2
  ),
  (
    'Transkrip Wawancara Lokal & Multibahasa',
    'transkrip-wawancara-gratis',
    'AI & Data Science',
    'Aplikasi desktop/lokal berbasis Python & Streamlit untuk mentranskripsikan rekaman wawancara video (.mp4) dan audio (.mp3) berdurasi panjang (3+ jam) menjadi dokumen .docx dan .txt verbatim dalam 6+ bahasa.',
    'Support Video 3+ Jam & 6 Bahasa',
    ARRAY['Python', 'Streamlit', 'Speech-to-Text AI', 'FFmpeg', 'python-docx'],
    'https://github.com/Narendra238/transkrip_wawancara_gratis',
    false,
    true,
    '2026',
    3
  ),
  (
    'Erudite Research Partner Web',
    'erudite-web',
    'Full-Stack Web',
    'Platform web modern untuk Erudite Research Partner yang memfasilitasi Study Club online, kolaborasi 50+ Research Matters, serta katalog lebih dari 100 layanan pendampingan riset akademik.',
    '100+ Layanan Riset Terselesaikan',
    ARRAY['Next.js', 'TypeScript', 'React', 'Tailwind CSS'],
    'https://github.com/Narendra238/erudite-web',
    false,
    true,
    '2026',
    4
  ),
  (
    'KostKita — Sistem Manajemen Hunian Kost',
    'kostkita',
    'Full-Stack Web',
    'Aplikasi web kolaboratif berbasis Laravel untuk manajemen kamar kost, pengelolaan profil penghuni, sistem autentikasi pengguna, serta pengujian terstruktur.',
    'Collaborative Laravel Web App',
    ARRAY['Laravel', 'PHP', 'Blade', 'MySQL', 'Vite'],
    'https://github.com/FarrasAja/KostKita',
    false,
    true,
    '2025',
    5
  ),
  (
    'Integrasi & Visualisasi Data Cuaca BMKG',
    'cuaca-bmkg',
    'Data & API',
    'Proyek eksplorasi dan integrasi data terbuka cuaca serta meteorologi dari BMKG untuk pemantauan dan visualisasi prakiraan cuaca secara terstruktur.',
    'Integrasi Open Data BMKG',
    ARRAY['Python', 'REST API', 'BMKG Open Data', 'Data Visualization'],
    'https://github.com/Narendra238/cuacaBMKG',
    false,
    true,
    '2026',
    6
  ),
  (
    'Custom QR Code Generator with Center Logo',
    'qr-code-generator',
    'Utility & Automation',
    'Generator QR Code interaktif berbasis Python dengan fitur penyematan logo kustom presisi di bagian tengah, tingkat koreksi kesalahan tinggi (ERROR_CORRECT_H), dan manajemen konfigurasi via .env.',
    'High Error Correction & Custom Logo',
    ARRAY['Python', 'Pillow (PIL)', 'qrcode', 'CLI Automation'],
    'https://github.com/Narendra238/QR-CODE',
    false,
    true,
    '2026',
    7
  ),
  (
    'Kalkulator Fisika SMA Komputasional',
    'kalkulator-fisika-sma',
    'Utility & Automation',
    'Proyek awal perjalanan pemrograman sejak bangku SMA yang baru diarsipkan ke GitHub: kumpulan modul kalkulator Fisika (Kinematika, Dinamika, Gravitasi Newton, Gerak Harmonik, Momentum, Usaha & Energi).',
    'First Coding Milestone (SMA)',
    ARRAY['Python', 'Computational Physics', 'CLI'],
    'https://github.com/Narendra238/KalkulatorFisikaSmaNih',
    false,
    true,
    '2023',
    8
  )
    '2023',
    8
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- SEED DATA: CERTIFICATES
-- ============================================================================
INSERT INTO public.certificates (title, issuer, year, category, credential_id, drive_url, sort_order)
VALUES
  (
    'Surat Keterangan Lulus — Sarjana Informatika (IPK 3.94/4.00)',
    'Universitas Ahmad Dahlan (UAD)',
    '2026',
    'Akademik',
    'Cum Laude - GPA 3.94/4.00',
    'https://drive.google.com/file/d/1n5wUt-bFMEKpgcqa1V1iFBaSrfzuR-HV/view?usp=sharing',
    1
  ),
  (
    'Sertifikat & LoA UMS SPARK 2026 — SmartRental Invoice AI (Binar Aurora)',
    'Universitas Muhammadiyah Surakarta (UMS SPARK)',
    '2026',
    'Publikasi & Riset AI',
    'Tim Binar Aurora',
    'https://drive.google.com/file/d/1Ohs04bPQ0iRKeQ9MfzuZFm0jwUfrMZIH/view?usp=sharing',
    2
  ),
  (
    'The Most Active Student — Studi Independen Batch 7: Data Science Basics',
    'Kampus Merdeka x PT Mitra Talenta Grup (Celerates)',
    '2024',
    'Penghargaan & MSIB',
    'MSIB Batch 7 Best Award',
    'https://drive.google.com/file/d/1REzwGkkoboUFfH0XxuKZJ8oUDq1xCJQN/view?usp=sharing',
    3
  ),
  (
    'Surat Pencatatan Ciptaan (HKI) — Video PkM Dakwah Digital Desain Grafis Canva',
    'Kementerian Hukum RI (DJKI)',
    '2025',
    'Hak Kekayaan Intelektual',
    'EC002025089484',
    'https://drive.google.com/file/d/1zUL8NXoc4W5WpCRbslhHq9Fyyz-H0pqM/view?usp=sharing',
    4
  ),
  (
    'Celerates Public Training: Generative AI',
    'PT Mitra Talenta Grup (Celerates)',
    '2025',
    'AI & Data Science',
    'Generative AI Training',
    'https://drive.google.com/file/d/1BxjjJYyQ8jZ2QmPlxVnUEO3VWACxjX9l/view?usp=sharing',
    5
  ),
  (
    'Sertifikasi Kompetensi — Associate Data Science',
    'Badan Nasional Sertifikasi Profesi (BNSP) • LSP P1 UAD',
    '2026',
    'Sertifikasi Profesi',
    'ADS20261030_10412097',
    'https://drive.google.com/file/d/1cSBMtIR0U1pB1hBThc_ZthnnMhgyNbFj/view?usp=sharing',
    6
  ),
  (
    'Sertifikat Asisten Praktikum — Data Mining & Machine Learning',
    'Laboratorium Informatika Universitas Ahmad Dahlan',
    '2026',
    'Asisten Praktikum',
    'NIM 2200018238',
    'https://drive.google.com/file/d/1PNKO9zZknuBv2o4uGngqHcpS_EYkWybQ/view?usp=sharing',
    7
  ),
  (
    'Sertifikat Asisten Praktikum — Pemrograman Mobile (PMob)',
    'Laboratorium Informatika Universitas Ahmad Dahlan',
    '2026',
    'Asisten Praktikum',
    'NIM 2200018238',
    'https://drive.google.com/file/d/1arQAqQ8LezuIrKG2vUfA24gw7F4Q8Bxa/view?usp=sharing',
    8
  ),
  (
    'Sertifikat Asisten Praktikum — Statistika Informatika',
    'Laboratorium Informatika Universitas Ahmad Dahlan',
    '2025',
    'Asisten Praktikum',
    'NIM 2200018238',
    'https://drive.google.com/file/d/1hoEv4bCAA-G5qiIIEakzZHr-J9UT7s05/view?usp=sharing',
    9
  ),
  (
    'Sertifikat Asisten Praktikum — Algoritma Pemrograman (Alpro)',
    'Laboratorium Informatika Universitas Ahmad Dahlan',
    '2024',
    'Asisten Praktikum',
    'NIM 2200018238',
    'https://drive.google.com/file/d/1r9DL5CLFhICs7mgOZ2d9STwfb8dwvOlZ/view?usp=sharing',
    10
  ),
  (
    'Sertifikat Asisten Praktikum — Dasar Pemrograman',
    'Laboratorium Informatika Universitas Ahmad Dahlan',
    '2024',
    'Asisten Praktikum',
    'NIM 2200018238',
    'https://drive.google.com/file/d/10TUF38EHKtdnNY5M0E-pxAi50O8WJq3_/view?usp=sharing',
    11
  );
