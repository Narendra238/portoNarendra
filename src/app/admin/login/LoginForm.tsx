"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { btnPrimary, inputCls } from "@/components/admin/ui";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      console.error("Supabase Login Error:", error);
      if (error.message.toLowerCase().includes("email not confirmed")) {
        setError("Email belum dikonfirmasi. Cek inbox email Anda atau buat user dengan opsi 'Auto Confirm User' di Supabase.");
      } else if (error.message.toLowerCase().includes("invalid login credentials")) {
        setError("Email atau password salah. Pastikan user sudah dibuat di Dashboard Supabase (Authentication > Users).");
      } else {
        setError(error.message || "Email atau password salah.");
      }
      setLoading(false);
      return;
    }

    router.replace(next);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="text-xs font-mono font-bold uppercase">Email</span>
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${inputCls} mt-1`}
        />
      </label>

      <label className="block">
        <span className="text-xs font-mono font-bold uppercase">Password</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${inputCls} mt-1`}
        />
      </label>

      {error && (
        <div className="p-2.5 border-2 border-neutral-900 bg-red-100 text-xs font-mono font-bold">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className={`${btnPrimary} w-full inline-flex items-center justify-center gap-2`}>
        <LogIn className="w-4 h-4" />
        {loading ? "Masuk..." : "Masuk"}
      </button>
    </form>
  );
}
