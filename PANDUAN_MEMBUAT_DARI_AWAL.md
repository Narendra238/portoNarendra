# Panduan Lengkap Membuat Website Portofolio Dinamis dari Nol
**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (Database, Auth, Storage) + Vercel  
**Studi Kasus:** Website Portofolio & CMS Admin Muhammad Narendra Hawari

Panduan ini disusun langkah demi langkah layaknya modul praktikum agar kamu bisa **membuat ulang seluruh website portofolio ini sendiri dari folder kosong hingga *live* di Vercel**, memahami alasan di balik setiap baris kode, dan tidak bergantung pada AI Agent.

---

## Daftar Isi
1. [Arsitektur & Alur Kerja Sistem](#1-arsitektur--alur-kerja-sistem)
2. [Tahap 1: Inisialisasi Proyek dari Folder Kosong](#2-tahap-1-inisialisasi-proyek-dari-folder-kosong)
3. [Tahap 2: Struktur Folder & Fungsinya](#3-tahap-2-struktur-folder--fungsinya)
4. [Tahap 3: Menerjemahkan Konsep Wireframe & Palet Warna ke CSS](#4-tahap-3-menerjemahkan-konsep-wireframe--palet-warna-ke-css)
5. [Tahap 4: Merancang Database, RLS & Storage di Supabase](#5-tahap-4-merancang-database-rls--storage-di-supabase)
6. [Tahap 5: Membuat Koneksi Supabase (Client & Server)](#6-tahap-5-membuat-koneksi-supabase-client--server)
7. [Tahap 6: Membuat Data Lokal & Pola Fallback di Server Component](#7-tahap-6-membuat-data-lokal--pola-fallback-di-server-component)
8. [Tahap 7: Membangun Halaman Publik Interaktif](#8-tahap-7-membangun-halaman-publik-interaktif)
9. [Tahap 8: Mengamankan Halaman `/admin` dengan Middleware & Auth](#9-tahap-8-mengamankan-halaman-admin-dengan-middleware--auth)
10. [Tahap 9: Membangun Panel Admin CRUD & Upload Gambar](#10-tahap-9-membangun-panel-admin-crud--upload-gambar)
11. [Tahap 10: Git, GitHub Private Repo, dan Deploy ke Vercel](#11-tahap-10-git-github-private-repo-dan-deploy-ke-vercel)
12. [Checklist Latihan Mandiri (Buat Ulang Tanpa AI)](#12-checklist-latihan-mandiri-buat-ulang-tanpa-ai)

---

## 1. Arsitektur & Alur Kerja Sistem

Sebelum menulis kode, pahami dulu bagaimana 3 komponen utama (**Next.js**, **Supabase**, dan **Vercel**) saling bekerja sama:

```text
[Pengunjung Website] 
       │
       ▼
  Halaman Publik (/)  ──(Server Component fetch)──► [Supabase PostgreSQL]
       │                                                    ▲
       ├── Kirim Form Kontak ──(INSERT contact_messages)────┤
       └── Centang Buku Tamu ──(INSERT guestbook pending)───┘

[Kamu / Admin]
       │
       ▼
  /admin/login ──(Supabase Auth Email+Password)──► Cookie Session
       │
       ▼
  /admin/* (Dilindungi Middleware + RLS Database)
       │
       ├── CRUD Profil, Services, Projects, Experiences, Certificates, Socials
       ├── Upload Foto/Gambar ke [Supabase Storage Bucket: portfolio]
       ├── Baca Inbox Pesan & Setujui Buku Tamu
       └── Panggil Server Action revalidatePath("/") ──► Halaman Publik langsung ter-update!
```

---

## 2. Tahap 1: Inisialisasi Proyek dari Folder Kosong

Kalau kamu mulai dari nol di folder baru, buka terminal (PowerShell / CMD) dan jalankan urutan perintah ini:

### 1. Buat proyek Next.js baru
```bash
npx create-next-app@latest porto-narendra
```
Saat ditanya di terminal, pilih opsi berikut:
* **Would you like to use TypeScript?** → `Yes`
* **Would you like to use ESLint?** → `Yes`
* **Would you like to use Tailwind CSS?** → `Yes`
* **Would you like your code inside a `src/` directory?** → `Yes`
* **Would you like to use App Router?** → `Yes`
* **Would you like to use Turbopack?** → `No` (atau `Yes`)
* **Would you like to customize the import alias (`@/*`)?** → `No`

### 2. Masuk ke folder proyek dan pasang library pendukung
```bash
cd porto-narendra
npm install @supabase/supabase-js @supabase/ssr lucide-react
```
**Penjelasan fungsi library:**
* `@supabase/supabase-js`: SDK utama untuk query database (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) dan upload file ke Supabase Storage.
* `@supabase/ssr`: Menyimpan session login Supabase di **HTTP Cookie** agar terbaca oleh *Next.js Middleware* dan *Server Components*.
* `lucide-react`: Kumpulan ikon modern yang ringan untuk React.

### 3. Izinkan gambar eksternal di `next.config.ts`
Agar komponen `<Image />` milik Next.js mengizinkan gambar dari Supabase Storage, buka `next.config.ts` dan atur `remotePatterns`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
```

---

## 3. Tahap 2: Struktur Folder & Fungsinya

Buat struktur folder seperti di bawah ini agar kode mudah dipelihara:

```text
porto-narendra/
├── public/
│   └── profile.jpg                  # Foto profil bawaan
├── supabase/
│   ├── schema.sql                   # SQL pembuatan tabel utama + seed data awal
│   └── admin.sql                    # SQL tabel dinamis, fungsi is_admin(), RLS & Storage
├── src/
│   ├── middleware.ts                # Penjaga gerbang rute /admin/*
│   ├── lib/
│   │   ├── supabase.ts              # Client Supabase publik + pengecekan konfigurasi .env
│   │   └── supabase/
│   │       ├── client.ts            # Supabase client untuk Browser (Client Component)
│   │       └── server.ts            # Supabase client untuk Server (membaca cookie auth)
│   ├── data/
│   │   └── portfolio.ts             # Tipe data TypeScript + data fallback lokal
│   ├── components/
│   │   ├── PortfolioClient.tsx      # Tampilan utama website publik
│   │   └── admin/
│   │       ├── ui.ts                # Class Tailwind tombol, input, dan kartu
│   │       ├── types.ts             # Tipe konfigurasi form & tabel CRUD
│   │       ├── configs.ts           # Daftar kolom untuk tiap menu admin
│   │       ├── ImageUpload.tsx      # Komponen upload file ke Supabase Storage
│   │       ├── FieldInput.tsx       # Komponen input dinamis (teks, array, gambar, select)
│   │       ├── AdminCrud.tsx        # Mesin tabel + modal tambah/edit/hapus generik
│   │       ├── SingleRecordForm.tsx # Form khusus tabel 1 baris (Profil)
│   │       └── AdminNav.tsx         # Menu sidebar admin
│   └── app/
│       ├── globals.css              # Konfigurasi warna dasar & background titik-titik
│       ├── layout.tsx               # HTML root & metadata SEO
│       ├── page.tsx                 # Halaman utama (Server Component fetch data)
│       └── admin/
│           ├── actions.ts           # Server Action: revalidatePath("/") & signOut()
│           ├── login/
│           │   ├── page.tsx         # Halaman login admin
│           │   └── LoginForm.tsx    # Form email & password
│           └── (panel)/
│               ├── layout.tsx       # Header & sidebar admin (cek session di server)
│               ├── page.tsx         # Dashboard ringkasan angka
│               ├── profile/page.tsx
│               ├── services/page.tsx
│               ├── projects/page.tsx
│               ├── experiences/page.tsx
│               ├── certificates/page.tsx
│               ├── socials/page.tsx
│               ├── messages/page.tsx
│               └── guestbook/page.tsx
└── .env.local                       # Menyimpan URL & Anon Key Supabase (JANGAN di-commit)
```

---

## 4. Tahap 3: Menerjemahkan Konsep Wireframe & Palet Warna ke CSS

Konsep UI kamu menggunakan gaya **Architectural Wireframe / Neo-Brutalism Grid** dengan 3 warna utama:
* **Primary Green:** `#2CBC2C`
* **Electric Accent Green:** `#00D800`
* **Base Paper Background:** `#F5F5F5`
* **Border & Shadow Ink:** `#141414` (`neutral-900`)

### Cara Membuat Efek "Wireframe Box" di Tailwind CSS:
1. **Background kertas bertitik (*dot-matrix*)** di `src/app/globals.css`:
   ```css
   body {
     background-color: #F5F5F5;
     color: #141414;
     background-image: radial-gradient(#d4d4d4 1px, transparent 1px);
     background-size: 20px 20px;
   }
   ```
2. **Bingkai utama terbagi garis tegas (`divide-y-2`)**:
   ```tsx
   <main className="max-w-6xl mx-auto bg-[#F5F5F5] border-2 border-neutral-900 shadow-[8px_8px_0px_0px_#141414] divide-y-2 divide-neutral-900">
     {/* Baris 1: Header */}
     {/* Baris 2: Hero Headline */}
     {/* Baris 3: 3-Column Services & Projects */}
     {/* Baris 4: 2-Column Split (Foto+Akademik | Sertifikat+Pengalaman) */}
     {/* Baris 5: 2-Column Split (Sosial Media | Peta Umbulharjo) */}
     {/* Baris 6: Contact Us */}
     {/* Baris 7: Buku Tamu */}
   </main>
   ```
3. **Kotak silang `[X]` khas gambar wireframe** pada kartu Services & Projects:
   Gunakan `linear-gradient` diagonal di sebuah `<div className="absolute inset-0 opacity-10">`:
   ```tsx
   style={{
     backgroundImage:
       "linear-gradient(to bottom right, transparent calc(50% - 1px), #141414, transparent calc(50% + 1px)), linear-gradient(to top right, transparent calc(50% - 1px), #141414, transparent calc(50% + 1px))",
   }}
   ```

---

## 5. Tahap 4: Merancang Database, RLS & Storage di Supabase

Ini bagian paling krusial agar website kamu aman. Karena `NEXT_PUBLIC_SUPABASE_ANON_KEY` ditempatkan di browser, **jangan pernah mengandalkan proteksi tampilan semata**. Keamanan sesungguhnya ada di **Row Level Security (RLS)** PostgreSQL.

### 1. Daftar Tabel yang Dibutuhkan
| Nama Tabel | Fungsi | Akses Publik (`anon`) | Akses Admin (`authenticated`) |
|---|---|---|---|
| `profile` | 1 baris data diri, kampus, skripsi, koordinat peta | `SELECT` | `ALL` (Baca & Tulis) |
| `services` | Kartu keahlian (*Our Services*) | `SELECT` | `ALL` |
| `projects` | Daftar repositori & proyek portofolio | `SELECT` | `ALL` |
| `experiences` | Riwayat kerja, asisten praktikum, organisasi | `SELECT` | `ALL` |
| `certificates` | Daftar sertifikat & SK Google Drive | `SELECT` | `ALL` |
| `socials` | Daftar tautan media sosial | `SELECT` | `ALL` |
| `contact_messages` | Pesan masuk dari form Contact Us | **`INSERT` saja** (tidak bisa dibaca publik) | `ALL` (Baca, tandai dibaca, hapus) |
| `guestbook` | Buku tamu pengunjung | **`INSERT`** (`is_approved=false`) & **`SELECT`** hanya yang `is_approved=true` | `ALL` (Setujui, edit, hapus) |

### 2. Fungsi Penentu Admin di PostgreSQL
Di `supabase/admin.sql`, kita membuat fungsi helper:
```sql
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE
AS $$ SELECT auth.uid() IS NOT NULL $$;
```
Artinya: selama pendaftaran akun baru (*public sign-up*) dimatikan di dashboard Supabase, satu-satunya user yang memiliki `auth.uid()` adalah akun admin yang kamu buat sendiri.

Jika kamu ingin mengunci hanya untuk 1 alamat email spesifik di level database:
```sql
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE
AS $$ SELECT (auth.jwt() ->> 'email') = 'muhammadnarendrahawari@gmail.com' $$;
```

### 3. Pola Policy RLS
Contoh cara menulis policy untuk tabel publik (`projects`):
```sql
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Semua pengunjung boleh membaca
CREATE POLICY public_read ON public.projects
  FOR SELECT TO anon, authenticated USING (true);

-- Hanya admin yang boleh menambah, mengubah, atau menghapus
CREATE POLICY admin_all ON public.projects
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
```

---

## 6. Tahap 5: Membuat Koneksi Supabase (Client & Server)

Di Next.js App Router, ada 2 lingkungan eksekusi: **Browser** (ketika admin mengklik tombol Simpan/Hapus) dan **Server** (ketika halaman dimuat atau Middleware memeriksa login).

### 1. Browser Client (`src/lib/supabase/client.ts`)
Dipakai di dalam komponen berlabel `"use client"`:
```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

### 2. Server Client (`src/lib/supabase/server.ts`)
Dipakai di Server Component (`src/app/admin/(panel)/layout.tsx`) dan Server Action (`src/app/admin/actions.ts`):
```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Aman diabaikan jika dipanggil dari Server Component
          }
        },
      },
    }
  );
}
```

---

## 7. Tahap 6: Membuat Data Lokal & Pola Fallback di Server Component

Salah satu teknik terbaik saat membangun portofolio adalah **menyediakan data *seed* lokal** di `src/data/portfolio.ts`.  
Mengapa?
1. Saat kamu baru mengembangkan UI di laptop dan belum sempat mengatur Supabase, website sudah langsung tampil utuh.
2. Jika suatu saat proyek Supabase Free Tier terkena *auto-pause* karena lama tidak dibuka, website kamu di Vercel **tidak akan error atau blank**, melainkan otomatis menampilkan data cadangan dari `src/data/portfolio.ts`.

Di `src/app/page.tsx`, kita mengambil seluruh tabel secara paralel dengan `Promise.all`:
```tsx
const [profileRes, servicesRes, projectsRes, expRes, certRes, socialRes, guestRes] =
  await Promise.all([
    supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
    supabase.from("services").select("*").order("sort_order", { ascending: true }),
    supabase.from("projects").select("*").order("sort_order", { ascending: true }),
    supabase.from("experiences").select("*").order("sort_order", { ascending: true }),
    supabase.from("certificates").select("*").order("sort_order", { ascending: true }),
    supabase.from("socials").select("*").order("sort_order", { ascending: true }),
    supabase.from("guestbook").select("id, name, message, created_at").order("created_at", { ascending: false }),
  ]);
```
Jika query berhasil, gunakan data dari Supabase; jika terjadi error koneksi, gunakan konstanta di `src/data/portfolio.ts`.

---

## 8. Tahap 7: Membangun Halaman Publik Interaktif

Di `src/components/PortfolioClient.tsx`, ada beberapa fitur interaktif yang perlu kamu pahami cara kerjanya:

### 1. Filter Kategori Project Otomatis
Daripada menulis daftar kategori secara *hardcode*, ambil kategori unik langsung dari data project yang datang dari database:
```tsx
const categories = [
  "ALL",
  ...Array.from(new Set(initialProjects.map((p) => p.category).filter(Boolean))),
];
```
Dengan cara ini, kalau kamu menambah project baru di Admin dengan kategori `"IoT & Hardware"`, tombol filter `"IoT & Hardware"` otomatis muncul di halaman depan!

### 2. Tombol Request Akses Ijazah via Email (`mailto:`)
Untuk dokumen sensitif seperti Ijazah yang tidak boleh diumbar bebas, gunakan protokol `mailto:` dengan `encodeURIComponent` agar subjek dan isi surat permohonan terisi otomatis:
```tsx
const ijazahMailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
  "Permohonan Akses Dokumen Ijazah - Muhammad Narendra Hawari"
)}&body=${encodeURIComponent(
  "Halo Muhammad Narendra Hawari,\n\nSaya bermaksud untuk meminta izin dan akses resmi ke dokumen Ijazah..."
)}`;
```

### 3. Peta Interaktif Dinamis Berdasarkan Koordinat
URL `<iframe>` OpenStreetMap dibangun dari `profile.mapLat` dan `profile.mapLng`:
```tsx
const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${
  profile.mapLng - 0.0175
}%2C${profile.mapLat - 0.02}%2C${profile.mapLng + 0.0175}%2C${
  profile.mapLat + 0.02
}&layer=mapnik&marker=${profile.mapLat}%2C${profile.mapLng}`;
```
Ketika kamu mengubah Latitude/Longitude di menu **Admin > Profil**, titik pin peta otomatis bergeser ke lokasi baru.

### 4. Form Contact Us + Opsi Buku Tamu
Saat pengunjung menekan tombol **SEND**:
1. Selalu simpan pesan lengkap (beserta email) ke tabel `contact_messages`.
2. Jika pengunjung mencentang *"Tampilkan nama & pesan saya di Buku Tamu"*, kirim juga `name` dan `message` (tanpa email!) ke tabel `guestbook` dengan status `is_approved = false`.
3. Setelah kamu menyetujuinya di **Admin > Buku Tamu**, barulah pesan itu tampil di bagian bawah website.

---

## 9. Tahap 8: Mengamankan Halaman `/admin` dengan Middleware & Auth

Bagaimana cara memastikan orang luar tidak bisa membuka `/admin/projects`?

### 1. Buat `src/middleware.ts`
Next.js otomatis menjalankan `middleware.ts` sebelum merender halaman yang cocok dengan `config.matcher`:
```ts
export const config = {
  matcher: ["/admin/:path*"],
};
```
Alur logika di dalam `middleware.ts`:
1. Cek user saat ini dengan `await supabase.auth.getUser()`.
2. **Jika belum login (`!user`)** dan mencoba mengakses `/admin/...` selain `/admin/login` → paksa *redirect* ke `/admin/login`.
3. **Jika sudah login (`user`)** dan membuka `/admin/login` → langsung *redirect* ke `/admin`.

### 2. Buat Halaman Login (`src/app/admin/login/LoginForm.tsx`)
Ketika form login di-submit, panggil:
```ts
const supabase = createClient();
const { error } = await supabase.auth.signInWithPassword({
  email: email.trim(),
  password,
});
```
Jika berhasil, cookie session otomatis tersimpan dan `router.replace("/admin")` membawa kamu masuk ke dashboard.

---

## 10. Tahap 9: Membangun Panel Admin CRUD & Upload Gambar

Daripada membuat 8 halaman form CRUD yang kodenya mirip satu sama lain (yang melelahkan dan rawan bug), gunakan pola **Data-Driven CRUD**:

1. **`src/components/admin/configs.ts`**: Hanya berisi daftar kolom (*schema*) tiap menu. Misalnya untuk `certificates`, kita cukup mendefinisikan kolom `title`, `issuer`, `year`, `category`, `drive_url`, dan `file_type`.
2. **`src/components/admin/AdminCrud.tsx`**: Satu komponen pintar yang membaca konfigurasi tersebut lalu otomatis membuatkan:
   * Tabel daftar data + kolom pencarian (*Search*)
   * Modal *Tambah Data* & *Edit Data*
   * Tombol *Hapus* dengan konfirmasi
   * Tombol *Quick Toggle* (misal tombol 1-klik **"Setujui"** di Buku Tamu atau **"Tandai dibaca"** di Inbox)
3. **`src/components/admin/ImageUpload.tsx`**: Mengunggah file gambar ke bucket `portfolio` di Supabase Storage:
   ```ts
   const { error } = await supabase.storage.from("portfolio").upload(path, file);
   const { data } = supabase.storage.from("portfolio").getPublicUrl(path);
   ```
   URL publik gambar yang dihasilkan langsung disimpan ke kolom `image_url` atau `photo_url`.
4. **Server Action `revalidatePublic()` (`src/app/admin/actions.ts`)**:
   Setiap kali proses tambah/edit/hapus selesai, panggil `revalidatePath("/")` agar cache halaman utama Next.js langsung diperbarui detik itu juga.

---

## 11. Tahap 10: Git, GitHub Private Repo, dan Deploy ke Vercel

### 1. Pastikan `.gitignore` Mengamankan File Rahasia
Sebelum `git add`, pastikan `.gitignore` memuat:
```text
node_modules
.next
.env
.env*.local
```
> **Penting:** Jangan pernah meng-commit `.env` atau `.env.local` ke GitHub.

### 2. Cek Build Lokal
Selalu jalankan build produksi di lokal sebelum push untuk memastikan tidak ada error TypeScript:
```bash
npm run build
```

### 3. Push ke GitHub
```bash
git init -b main
git add .
git commit -m "feat: initial dynamic portfolio website with Supabase CMS"
gh repo create portoNarendra --private --source=. --remote=origin --push
```

### 4. Deploy ke Vercel
1. Buka [vercel.com/new](https://vercel.com/new) dan *Import* repositori `portoNarendra`.
2. Pada bagian **Environment Variables**, tambahkan:
   * `NEXT_PUBLIC_SUPABASE_URL` = URL project Supabase kamu
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Publishable / Anon Key Supabase kamu
3. Klik **Deploy**.

---

## 12. Checklist Latihan Mandiri (Buat Ulang Tanpa AI)

Jika kamu ingin menguji pemahamanmu dengan membangun ulang proyek ini sendiri di folder latihan terpisah, ikuti checklist ini secara berurutan:

- [ ] **Langkah 1:** Buat proyek Next.js baru dengan `npx create-next-app@latest` dan install `@supabase/supabase-js`, `@supabase/ssr`, `lucide-react`.
- [ ] **Langkah 2:** Buat project baru di Supabase, jalankan SQL pembuatan tabel (`schema.sql` & `admin.sql`), buat 1 user di menu *Authentication > Users*, dan matikan *Allow new users to sign up*.
- [ ] **Langkah 3:** Buat `.env.local` dan isi `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- [ ] **Langkah 4:** Buat `src/lib/supabase.ts`, `src/lib/supabase/client.ts`, dan `src/lib/supabase/server.ts`.
- [ ] **Langkah 5:** Buat tipe data TypeScript dan data awal di `src/data/portfolio.ts`.
- [ ] **Langkah 6:** Bangun halaman publik `src/app/page.tsx` (Server Component) dan `src/components/PortfolioClient.tsx` (Client Component) sesuai 6 baris wireframe.
- [ ] **Langkah 7:** Buat `src/middleware.ts` dan halaman `/admin/login` lalu uji apakah `/admin` otomatis mengarahkan ke halaman login saat belum masuk.
- [ ] **Langkah 8:** Bangun komponen CRUD admin (`FieldInput`, `ImageUpload`, `AdminCrud`, `SingleRecordForm`) dan halaman-halaman di bawah `src/app/admin/(panel)/`.
- [ ] **Langkah 9:** Uji tambah/edit project dari `/admin/projects`, setujui pesan buku tamu di `/admin/guestbook`, dan pastikan perubahannya muncul di halaman utama `/`.
- [ ] **Langkah 10:** Jalankan `npm run build` hingga hijau (0 error), lalu push ke GitHub dan deploy ke Vercel.
