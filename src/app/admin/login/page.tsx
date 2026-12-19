import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Admin Login — Narendra Portfolio",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, string> = {
  reset_link_invalid:
    "Link reset password tidak valid, sudah kedaluwarsa, atau dibuka di browser berbeda. Silakan minta link baru melalui 'Lupa password?'.",
  supabase_not_configured:
    "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const safeNext =
    next && next.startsWith("/admin") && !next.startsWith("//") && !next.includes("\\")
      ? next
      : "/admin";
  const initialError = error ? ERROR_MESSAGES[error] ?? "" : "";

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#F5F5F5]">
      <div className="w-full max-w-md bg-white border-2 border-neutral-900 shadow-[8px_8px_0px_0px_#141414]">
        <div className="px-6 py-4 border-b-2 border-neutral-900 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#2CBC2C] border-2 border-neutral-900 flex items-center justify-center font-black text-white text-sm shadow-[2px_2px_0px_0px_#141414]">
            MNH
          </div>
          <div>
            <h1 className="font-black uppercase tracking-tight leading-none">Admin Panel</h1>
            <p className="text-[11px] font-mono text-neutral-600 mt-0.5">Khusus pemilik website</p>
          </div>
        </div>

        <div className="p-6">
          {!isSupabaseConfigured && (
            <div className="mb-4 p-3 border-2 border-neutral-900 bg-amber-100 text-xs font-mono font-bold">
              Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan
              NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local (atau Environment Variables Vercel).
            </div>
          )}
          <LoginForm next={safeNext} initialError={initialError} />
        </div>
      </div>
    </main>
  );
}
