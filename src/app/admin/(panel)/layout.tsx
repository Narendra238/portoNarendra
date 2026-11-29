import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import AdminNav from "@/components/admin/AdminNav";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../actions";

export const metadata: Metadata = {
  title: "Admin — Narendra Portfolio",
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <header className="sticky top-0 z-40 bg-[#F5F5F5] border-b-2 border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#2CBC2C] border-2 border-neutral-900 flex items-center justify-center font-black text-white text-xs shadow-[2px_2px_0px_0px_#141414]">
              MNH
            </div>
            <div>
              <div className="font-black uppercase tracking-tight leading-none">Admin Panel</div>
              <div className="text-[11px] font-mono text-neutral-600 mt-0.5">{user.email}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-white hover:bg-[#00D800]/30 border-2 border-neutral-900 text-xs font-bold uppercase inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Lihat Website
            </a>
            <form action={signOut}>
              <button
                type="submit"
                className="px-3 py-1.5 bg-neutral-900 text-white hover:bg-red-700 border-2 border-neutral-900 text-xs font-bold uppercase inline-flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[210px_1fr] gap-6">
        <aside>
          <AdminNav />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
