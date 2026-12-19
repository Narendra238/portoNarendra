import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password Admin — Narendra Portfolio",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?error=reset_link_invalid");
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#F5F5F5]">
      <div className="w-full max-w-md bg-white border-2 border-neutral-900 shadow-[8px_8px_0px_0px_#141414]">
        <div className="px-6 py-4 border-b-2 border-neutral-900 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#2CBC2C] border-2 border-neutral-900 flex items-center justify-center font-black text-white text-sm shadow-[2px_2px_0px_0px_#141414]">
            MNH
          </div>
          <div>
            <h1 className="font-black uppercase tracking-tight leading-none">Reset Password</h1>
            <p className="text-[11px] font-mono text-neutral-600 mt-0.5">
              Buat password baru akun admin
            </p>
          </div>
        </div>

        <div className="p-6">
          <ResetPasswordForm email={user.email ?? ""} />
        </div>
      </div>
    </main>
  );
}
