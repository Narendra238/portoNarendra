# Portofolio Muhammad Narendra Hawari (Next.js + Supabase + Vercel)

Website profil dan portofolio **Muhammad Narendra Hawari, S.Kom.** dengan **panel admin** untuk mengelola konten secara dinamis.

## Konsep Desain
Wireframe grid layout dengan palet: `#2CBC2C`, `#00D800`, dasar `#F5F5F5`, border `#141414`.

## Struktur
- `src/app/page.tsx`: halaman publik (Server Component). Membaca Supabase, fallback ke `src/data/portfolio.ts`.
- `src/components/PortfolioClient.tsx`: UI publik (termasuk Buku Tamu).
- `src/app/admin/*`: panel admin (login + CRUD). Dilindungi `src/middleware.ts` dan RLS.
- `src/components/admin/*`: komponen CRUD generik, upload gambar, konfigurasi tiap halaman admin.
- `supabase/schema.sql`: tabel dasar + seed. `supabase/admin.sql`: tabel dinamis, RLS, storage, seed.

## Setup Supabase (urutan penting)
1. SQL Editor: jalankan `supabase/schema.sql`, lalu `supabase/admin.sql` (aman diulang).
2. **Authentication > Users > Add user**: buat akun admin (email + password), centang *Auto Confirm User*.
3. **Authentication > Sign In / Providers**: matikan *Allow new users to sign up*.
4. Salin Project URL + publishable/anon key ke `.env.local` (dan ke Environment Variables Vercel):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```

## Menjalankan
```bash
npm install
npm run dev
```
- Website: `http://localhost:3000`
- Admin: `http://localhost:3000/admin` (diarahkan ke `/admin/login` bila belum login)

## Fitur Admin
Profil, Services, Projects (dengan upload gambar), Experiences, Certificates, Social Media, Inbox Pesan (tandai dibaca / balas / hapus), dan moderasi Buku Tamu. Setiap simpan langsung memperbarui halaman publik tanpa deploy ulang.

## Keamanan
- Pengunjung hanya bisa **membaca** konten publik dan **mengirim** pesan / buku tamu (RLS).
- Tulis / baca inbox hanya untuk user yang login. Fungsi `public.is_admin()` bisa dibatasi ke 1 email.
- Jangan pernah commit password atau service-role key. Hanya anon/publishable key yang dipakai di aplikasi ini.
