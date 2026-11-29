-- ============================================================================
-- ADMIN & DYNAMIC CONTENT MIGRATION
-- Jalankan SETELAH supabase/schema.sql (aman dijalankan berulang / idempotent)
-- ============================================================================

-- 0. Helper: siapa yang dianggap admin = user yang sudah login (authenticated).
--    PENTING: matikan sign-up publik di Authentication > Sign In / Providers,
--    sehingga hanya akun yang kamu buat manual yang bisa login.
--    Ingin dibatasi ke 1 email? Ganti isi fungsi ini, contoh:
--      select (auth.jwt() ->> 'email') = 'emailkamu@gmail.com'
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE
AS $$ SELECT auth.uid() IS NOT NULL $$;

-- 1. Kolom tambahan pada tabel lama
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS code_preview TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE public.certificates ADD COLUMN IF NOT EXISTS file_type TEXT DEFAULT 'PDF';
ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE;

-- 2. Tabel baru
CREATE TABLE IF NOT EXISTS public.profile (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL DEFAULT '',
  short_name TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  coordinates TEXT NOT NULL DEFAULT '',
  map_lat NUMERIC DEFAULT -7.8144,
  map_lng NUMERIC DEFAULT 110.3874,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  university TEXT NOT NULL DEFAULT '',
  degree TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL DEFAULT '',
  gpa TEXT NOT NULL DEFAULT '',
  nim TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  academic_focus TEXT NOT NULL DEFAULT '',
  thesis TEXT NOT NULL DEFAULT '',
  msib_report TEXT NOT NULL DEFAULT '',
  current_role_label TEXT NOT NULL DEFAULT '',
  current_role_title TEXT NOT NULL DEFAULT '',
  current_role_desc TEXT NOT NULL DEFAULT '',
  skl_url TEXT,
  photo_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.services (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.socials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.guestbook (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Row Level Security
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.socials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guestbook ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 3a. Konten publik: semua orang boleh baca, hanya admin boleh tulis
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['projects','experiences','certificates','services','socials','profile'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Allow public read on %s" ON public.%I', t, t);
    EXECUTE format('DROP POLICY IF EXISTS public_read ON public.%I', t);
    EXECUTE format('CREATE POLICY public_read ON public.%I FOR SELECT TO anon, authenticated USING (true)', t);
    EXECUTE format('DROP POLICY IF EXISTS admin_all ON public.%I', t);
    EXECUTE format('CREATE POLICY admin_all ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', t);
  END LOOP;
END $$;

-- 3b. Pesan kontak: publik hanya boleh KIRIM; baca/ubah/hapus khusus admin
DROP POLICY IF EXISTS "Allow public insert on contact_messages" ON public.contact_messages;
DROP POLICY IF EXISTS public_insert ON public.contact_messages;
CREATE POLICY public_insert ON public.contact_messages
  FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(message) BETWEEN 1 AND 2000 AND char_length(email) BETWEEN 3 AND 200);
DROP POLICY IF EXISTS admin_all ON public.contact_messages;
CREATE POLICY admin_all ON public.contact_messages
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 3c. Buku tamu: publik boleh kirim (menunggu persetujuan) dan hanya melihat yang disetujui
DROP POLICY IF EXISTS public_insert ON public.guestbook;
CREATE POLICY public_insert ON public.guestbook
  FOR INSERT TO anon, authenticated
  WITH CHECK (is_approved = FALSE AND char_length(name) BETWEEN 1 AND 80 AND char_length(message) BETWEEN 1 AND 500);
DROP POLICY IF EXISTS public_read_approved ON public.guestbook;
CREATE POLICY public_read_approved ON public.guestbook
  FOR SELECT TO anon, authenticated USING (is_approved = TRUE);
DROP POLICY IF EXISTS admin_all ON public.guestbook;
CREATE POLICY admin_all ON public.guestbook
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Hak akses tabel (RLS tetap yang menentukan baris mana yang boleh)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.projects, public.experiences, public.certificates,
  public.services, public.socials, public.profile, public.guestbook TO anon;
GRANT INSERT ON public.contact_messages, public.guestbook TO anon;
GRANT ALL ON public.projects, public.experiences, public.certificates, public.services,
  public.socials, public.profile, public.guestbook, public.contact_messages TO authenticated;

-- 5. Storage bucket publik untuk gambar (upload hanya admin)
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio', 'portfolio', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS portfolio_public_read ON storage.objects;
CREATE POLICY portfolio_public_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'portfolio');
DROP POLICY IF EXISTS portfolio_admin_insert ON storage.objects;
CREATE POLICY portfolio_admin_insert ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'portfolio' AND public.is_admin());
DROP POLICY IF EXISTS portfolio_admin_update ON storage.objects;
CREATE POLICY portfolio_admin_update ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'portfolio' AND public.is_admin());
DROP POLICY IF EXISTS portfolio_admin_delete ON storage.objects;
CREATE POLICY portfolio_admin_delete ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'portfolio' AND public.is_admin());

-- ============================================================================
-- SEED DATA (hanya terisi jika tabel masih kosong)
-- ============================================================================

-- Preview kode untuk project yang sudah ada
UPDATE public.projects SET code_preview = 'LLM Invoice Extraction -> Structured JSON -> Rental Analytics' WHERE slug = 'smartrental-invoice-ai' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = 'Filament v5 Admin Panel • Attendance & Daily Journal Monitor' WHERE slug = 'presensi-maganghub' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = 'MP4/MP3 (500MB-3GB) -> Local Verbatim Transcription -> .DOCX' WHERE slug = 'transkrip-wawancara-gratis' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = 'Next.js App Router • Interactive Study Club & Research Portal' WHERE slug = 'erudite-web' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = 'Models: Kamar, ProfileUsersKost, User • Full Automated Tests' WHERE slug = 'kostkita' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = 'BMKG Weather Endpoint -> Real-time Meteorology Parser' WHERE slug = 'cuaca-bmkg' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = 'ERROR_CORRECT_H (30% Tolerance) + Embedded Brand Logo' WHERE slug = 'qr-code-generator' AND code_preview IS NULL;
UPDATE public.projects SET code_preview = '8 Modul Fisika SMA • Kinematika, Gravitasi, Momentum & Energi' WHERE slug = 'kalkulator-fisika-sma' AND code_preview IS NULL;

UPDATE public.certificates SET file_type = 'JPG' WHERE drive_url LIKE '%1REzwGkkoboUFfH0XxuKZJ8oUDq1xCJQN%';

-- Profil (1 baris)
INSERT INTO public.profile (id, name, short_name, title, location, coordinates, map_lat, map_lng, phone, email,
  university, degree, period, gpa, nim, summary, summary_en, academic_focus, thesis, msib_report,
  current_role_label, current_role_title, current_role_desc, skl_url)
VALUES (
  1,
  'MUHAMMAD NARENDRA HAWARI',
  'NARENDRA.238',
  'Data Scientist • AI/LLM Engineer • Full-Stack Web Developer',
  'Umbulharjo, Kota Yogyakarta, Daerah Istimewa Yogyakarta',
  '7°48''51.8"S 110°23''14.5"E',
  -7.8144, 110.3874,
  '+62-812-1561-5533',
  'muhammadnarendrahawari@gmail.com',
  'Universitas Ahmad Dahlan (UAD)',
  'Bachelor of Informatics (S.Kom.)',
  'Sep 2022 – Jun 2026',
  '3.94 / 4.00',
  '2200018238',
  'Lulusan S1 Informatika Universitas Ahmad Dahlan (IPK 3.94/4.00) dengan spesialisasi Data Science, Large Language Model (LLM), dan pengembangan web Full-Stack. Memiliki ketertarikan kuat pada sektor transportasi, rekayasa sistem, dan transformasi digital untuk meningkatkan efisiensi operasional berbasis data.',
  'I am an Informatics graduate specializing in data science with a strong interest in transportation and engineering. Passionate about leveraging data-driven insights and technology to solve real-world problems. Equipped with strong analytical and problem-solving skills, I am eager to contribute to innovative solutions that enhance efficiency, optimize operations, and support sustainability in the transportation sector.',
  'Fokus riset pada penerapan K-Means Clustering dan Large Language Model (Gemini LLM) untuk otomasi bisnis dan segmentasi pelanggan.',
  'Development of a K-Means and Large Language Model-Based Chatbot for Business Owners at Hashsky Motor Rental Yogyakarta',
  'Integrating K-Means and Gemini LLM for Coffee Shop Customer Segmentation',
  'CURRENT ROLE • AUG 2026 - PRESENT',
  'Intern Data Analyst — Balai Diklat Industri (BDI) Yogyakarta',
  'Kementerian Perindustrian RI (Maganghub Kemenaker Batch 1): Data Evaluation, Laravel Developer (SIDIA Kemenperin), System QA (PNBP), & Audit Aset TI BMN.',
  'https://drive.google.com/file/d/1n5wUt-bFMEKpgcqa1V1iFBaSrfzuR-HV/view?usp=sharing'
)
ON CONFLICT (id) DO NOTHING;

-- Services
INSERT INTO public.services (code, title, description, tags, sort_order)
SELECT * FROM (VALUES
  ('SRV-01', 'Data Science & AI / LLM Engineering',
   'Pengembangan sistem cerdas berbasis Machine Learning (K-Means Clustering, Predictive Analytics), integrasi Large Language Model (Gemini AI), OCR dokumen keuangan, dan Speech-to-Text.',
   ARRAY['Python','Gemini LLM','Scikit-Learn','Data Mining','Streamlit']::text[], 1),
  ('SRV-02', 'Full-Stack Web & GovTech Systems',
   'Pembangunan aplikasi web modern skala institusi dan bisnis menggunakan ekosistem Next.js (TypeScript) serta Laravel + Filament dengan arsitektur database terstruktur.',
   ARRAY['Next.js','TypeScript','Laravel 13','Filament v5','Supabase']::text[], 2),
  ('SRV-03', 'Data Analytics, QA & Visualization',
   'Evaluasi data, visualisasi dashboard interaktif, penjaminan mutu sistem (System QA & Documentation), serta audit inventaris aset TI dan jaringan pemerintahan.',
   ARRAY['Data Visualization','SQL','System QA','BMKG API','Statistical Analysis']::text[], 3)
) AS v(code, title, description, tags, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.services);

-- Socials
INSERT INTO public.socials (name, handle, url, category, sort_order)
SELECT * FROM (VALUES
  ('LinkedIn', 'muhammad-narendra-hawari', 'https://www.linkedin.com/in/muhammad-narendra-hawari/', 'Professional Network', 1),
  ('GitHub', 'Narendra238', 'https://github.com/Narendra238', 'Code Repository', 2),
  ('Instagram', '@mnrndrhwr', 'https://www.instagram.com/mnrndrhwr/', 'Daily & Social', 3),
  ('Strava', 'Athlete #89808178', 'https://www.strava.com/athletes/89808178', 'Endurance & Activity', 4),
  ('YouTube', '@masnarendro', 'https://www.youtube.com/@masnarendro', 'Video Channel', 5),
  ('Facebook', 'mas.narendro', 'https://www.facebook.com/mas.narendro', 'Community', 6),
  ('Email', 'muhammadnarendrahawari@gmail.com', 'mailto:muhammadnarendrahawari@gmail.com', 'Direct Inquiry', 7)
) AS v(name, handle, url, category, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.socials);

-- Experiences
INSERT INTO public.experiences (role, organization, location, period, type, description, certificate_url, sort_order)
SELECT * FROM (VALUES
  ('Intern Data Analyst — Maganghub Kemenaker 2026 Batch 1',
   'Balai Diklat Industri (BDI) Yogyakarta — Kementerian Perindustrian RI',
   'Yogyakarta, Indonesia', 'Agu 2026 – Sekarang', 'work',
   ARRAY['Data Evaluation & Visualization Specialist untuk program pendidikan dan pelatihan industri nasional.',
         'Laravel Web Developer pada pengembangan aplikasi SIDIA Kemenperin serta sistem Monev Presensi MagangHub.',
         'System Quality Assurance & Documentation untuk PNBP Management System.',
         'Mengelola ekosistem Pemerintahan Digital (Pemdi), pemeliharaan aplikasi web utama, optimasi keamanan infrastruktur jaringan, serta audit inventaris aset TI Barang Milik Negara (BMN).']::text[],
   NULL::text, 1),
  ('Lab Teaching Assistant — Data Mining & Machine Learning',
   'Laboratorium Informatika Universitas Ahmad Dahlan (UAD)',
   'Yogyakarta, Indonesia', 'Sep 2025 – Jan 2026', 'asprak',
   ARRAY['Membimbing praktikan dalam tahapan data mining, data preprocessing, dan pemilihan algoritma pemodelan.',
         'Mendampingi mahasiswa membangun model Machine Learning, pengujian (testing), serta evaluasi training dataset.']::text[],
   'https://drive.google.com/file/d/1PNKO9zZknuBv2o4uGngqHcpS_EYkWybQ/view?usp=sharing', 2),
  ('Lab Teaching Assistant — Mobile Programming',
   'Laboratorium Informatika Universitas Ahmad Dahlan (UAD)',
   'Yogyakarta, Indonesia', 'Sep 2025 – Jan 2026', 'asprak',
   ARRAY['Membimbing mahasiswa dalam perancangan arsitektur dan pembuatan proyek aplikasi berbasis perangkat bergerak (Mobile Application).']::text[],
   'https://drive.google.com/file/d/1arQAqQ8LezuIrKG2vUfA24gw7F4Q8Bxa/view?usp=sharing', 3),
  ('Student Employment — Media & Documentation',
   'Magister Manajemen Pendidikan (S2) — FKIP UAD',
   'Yogyakarta, Indonesia', 'Sep 2024 – Sep 2025', 'work',
   ARRAY['Merancang dan memproduksi konten kreatif feed media sosial program studi.',
         'Menulis dan mempublikasikan rilis berita kegiatan akademik.',
         'Mengelola dokumentasi acara dan penyusunan laporan rapat resmi.']::text[],
   NULL::text, 4),
  ('Lab Teaching Assistant — Statistics Informatics',
   'Laboratorium Informatika Universitas Ahmad Dahlan (UAD)',
   'Yogyakarta, Indonesia', 'Sep 2024 – Jan 2025', 'asprak',
   ARRAY['Membimbing mahasiswa dalam analisis statistika, pengolahan data, serta visualisasi baik dengan perhitungan manual maupun komputasional.']::text[],
   'https://drive.google.com/file/d/1hoEv4bCAA-G5qiIIEakzZHr-J9UT7s05/view?usp=sharing', 5),
  ('Lab Teaching Assistant — Algorithm Programming',
   'Laboratorium Informatika Universitas Ahmad Dahlan (UAD)',
   'Yogyakarta, Indonesia', 'Mar 2024 – Agu 2024', 'asprak',
   ARRAY['Mendampingi dan mengevaluasi sesi praktikum Algoritma dan Pemrograman bagi mahasiswa Informatika.']::text[],
   'https://drive.google.com/file/d/1r9DL5CLFhICs7mgOZ2d9STwfb8dwvOlZ/view?usp=sharing', 6),
  ('Lab Teaching Assistant — Basic Programming',
   'Laboratorium Informatika Universitas Ahmad Dahlan (UAD)',
   'Yogyakarta, Indonesia', 'Sep 2023 – Feb 2024', 'asprak',
   ARRAY['Membimbing mahasiswa tahun pertama dalam memahami logika dasar pemrograman dan penyelesaian kasus praktikum di laboratorium.']::text[],
   'https://drive.google.com/file/d/10TUF38EHKtdnNY5M0E-pxAi50O8WJq3_/view?usp=sharing'::text, 7),
  ('Leader of KKN Team — KKN Reguler 145 VII.B.3',
   'Universitas Ahmad Dahlan (Lembah Merapi Camp & Girikerto)',
   'Sleman, DI Yogyakarta', 'Jul 2025 – Sep 2025', 'organization',
   ARRAY['Memimpin tim KKN, menjalin komunikasi strategis dengan pemangku kepentingan wilayah, dan mengeksekusi proyek pengembangan di Lembah Merapi Camp.',
         'Menginisiasi kolaborasi kegiatan bersama SD Muhammadiyah Girikerto, TK ABA Nganggring, dan Merapi Valley.']::text[],
   NULL::text, 8),
  ('Leader of KPUM Informatika 2023',
   'Komisi Pemilihan Umum Program Studi Informatika UAD',
   'Yogyakarta, Indonesia', 'Nov 2023 – Feb 2024', 'organization',
   ARRAY['Mengoordinasikan sosialisasi, debat kandidat, dan pelaksanaan pemilihan umum mahasiswa Informatika secara menyeluruh.',
         'Bertanggung jawab penuh atas tata kelola administrasi internal-eksternal serta pembinaan seluruh kepala divisi.']::text[],
   NULL::text, 9)
) AS v(role, organization, location, period, type, description, certificate_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.experiences);
