# Portofolio Muhammad Narendra Hawari (Next.js + Supabase + Vercel)

Website profil dan portofolio resmi **Muhammad Narendra Hawari, S.Kom.** (Bachelor of Informatics Universitas Ahmad Dahlan — GPA 3.94/4.00).

## 🎨 Konsep Desain & Warna
Dirancang mengikuti blueprint **Wireframe Grid Layout** dengan palet warna:
- **Primary Green**: `#2CBC2C`
- **Electric Accent Green**: `#00D800`
- **Base Background**: `#F5F5F5`
- **Architectural Border**: `#141414`

## 📂 Struktur Proyek
- `src/app/page.tsx` — Server Component dengan koneksi otomatis ke Supabase & fallback ke data lokal (`src/data/portfolio.ts`).
- `src/components/PortfolioClient.tsx` — Komponen UI utama sesuai struktur wireframe (Header, Hero Headline, 3-Column Services & 8 GitHub Projects, 2-Column Split Profile/Photo & 10 Certificates/Asprak, 2-Column Split About/7 Socials & Peta Kota Yogyakarta, serta Contact Us Form).
- `src/data/portfolio.ts` — Dataset lengkap yang telah diekstrak dari CV, 8 repositori GitHub, dan 10 dokumen Google Drive (Sertifikat, HKI, SKL, LoA UMS SPARK 2026, serta SK Asisten Praktikum).
- `supabase/schema.sql` — Script SQL siap pakai (lengkap dengan Row Level Security & `INSERT` seed data) untuk dijalankan di SQL Editor Supabase.

## 🚀 Cara Menjalankan secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000` di browser.

## 🗄️ Cara Menghubungkan ke Supabase & Deploy ke Vercel
1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka menu **SQL Editor** di dashboard Supabase, lalu *copy-paste* dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql).
3. Salin `Project URL` dan `anon public key` dari menu **Project Settings > API** di Supabase.
4. Buat file `.env.local` (atau masukkan di **Environment Variables** saat deploy ke **Vercel**):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
5. Push ke GitHub dan import repositori ke [Vercel](https://vercel.com/) — selesai!
