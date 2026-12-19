"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, LogIn, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";

export default function LoginForm({
  next,
  initialError = "",
}: {
  next: string;
  initialError?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");

  function switchMode(target: "login" | "forgot") {
    setMode(target);
    setError("");
    setNotice("");
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      console.error("Supabase Login Error:", error);
      if (error.message.toLowerCase().includes("email not confirmed")) {
        setError(
          "Email belum dikonfirmasi. Cek inbox email Anda atau buat user dengan opsi 'Auto Confirm User' di Supabase."
        );
      } else if (error.message.toLowerCase().includes("invalid login credentials")) {
        setError(
          "Email atau password salah. Pastikan user sudah dibuat di Dashboard Supabase (Authentication > Users)."
        );
      } else {
        setError(error.message || "Email atau password salah.");
      }
      setLoading(false);
      return;
    }

    router.replace(next);
    router.refresh();
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Masukkan email admin terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=/admin/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo,
    });

    if (error) {
      console.error("Supabase Reset Password Error:", error);
      const msg = error.message.toLowerCase();
      if (error.status === 429 || msg.includes("rate limit")) {
        setError(
          "Terlalu banyak permintaan reset. Email bawaan Supabase dibatasi 2 email/jam, silakan tunggu sebentar lalu coba lagi."
        );
      } else {
        setError(
          "Gagal mengirim email reset password. Periksa kembali format email atau pengaturan SMTP & URL Configuration di Supabase."
        );
      }
      setLoading(false);
      return;
    }

    setNotice(
      "Jika email tersebut terdaftar sebagai admin, link reset password telah dikirim. Periksa kotak masuk atau folder Spam, lalu buka link tersebut di browser ini."
    );
    setLoading(false);
  }

  if (mode === "forgot") {
    return (
      <form onSubmit={handleForgotPassword} className="space-y-4">
        <div className="p-2.5 border-2 border-neutral-900 bg-[#F5F5F5] text-xs font-mono leading-relaxed">
          Masukkan email admin Anda untuk menerima link reset password. Pastikan membuka link dari
          email di <strong>browser yang sama</strong>.
        </div>

        <label className="block">
          <span className="text-xs font-mono font-bold uppercase">Email Admin</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </label>

        {error && (
          <div className="p-2.5 border-2 border-neutral-900 bg-red-100 text-xs font-mono font-bold">
            {error}
          </div>
        )}

        {notice && (
          <div className="p-2.5 border-2 border-neutral-900 bg-[#00D800]/20 text-xs font-mono font-bold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2CBC2C]" />
            <span>{notice}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`${btnPrimary} w-full inline-flex items-center justify-center gap-2`}
        >
          <Mail className="w-4 h-4" />
          {loading ? "Mengirim..." : "Kirim Link Reset Password"}
        </button>

        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`${btnGhost} w-full inline-flex items-center justify-center gap-2`}
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Login
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleLogin} className="space-y-4">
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

      <div className="block">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="admin-password" className="text-xs font-mono font-bold uppercase">
            Password
          </label>
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            className="text-[11px] font-mono font-bold text-[#2CBC2C] hover:underline cursor-pointer"
          >
            Lupa password?
          </button>
        </div>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${inputCls} mt-1`}
        />
      </div>

      {error && (
        <div className="p-2.5 border-2 border-neutral-900 bg-red-100 text-xs font-mono font-bold">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className={`${btnPrimary} w-full inline-flex items-center justify-center gap-2`}
      >
        <LogIn className="w-4 h-4" />
        {loading ? "Masuk..." : "Masuk"}
      </button>
    </form>
  );
}
