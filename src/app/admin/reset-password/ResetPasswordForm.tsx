"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";

export default function ResetPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => {
      router.replace("/admin");
      router.refresh();
    }, 1500);
    return () => clearTimeout(timer);
  }, [done, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      console.error("Supabase Password Update Error:", error);
      const msg = error.message.toLowerCase();
      if (msg.includes("same password") || msg.includes("different from the old")) {
        setError("Password baru harus berbeda dari password sebelumnya.");
      } else if (msg.includes("session") || msg.includes("jwt") || msg.includes("auth")) {
        setError("Sesi reset password sudah habis. Silakan minta link reset baru.");
      } else {
        setError(error.message || "Gagal memperbarui password. Silakan coba lagi.");
      }
      setLoading(false);
      return;
    }

    setLoading(false);
    setDone(true);
  }

  if (done) {
    return (
      <div className="space-y-4">
        <div className="p-3 border-2 border-neutral-900 bg-[#00D800]/20 text-xs font-mono font-bold flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2CBC2C]" />
          <div>
            Password berhasil diperbarui! Mengarahkan ke Dashboard Admin...
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            router.replace("/admin");
            router.refresh();
          }}
          className={`${btnPrimary} w-full inline-flex items-center justify-center gap-2`}
        >
          Masuk ke Dashboard
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-2.5 border-2 border-neutral-900 bg-[#F5F5F5] text-[11px] font-mono">
        Mengatur ulang password untuk:{" "}
        <span className="font-bold break-all">{email}</span>
      </div>

      <label className="block">
        <span className="text-xs font-mono font-bold uppercase">Password Baru</span>
        <div className="relative mt-1">
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputCls} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-900"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </label>

      <label className="block">
        <span className="text-xs font-mono font-bold uppercase">Konfirmasi Password Baru</span>
        <div className="relative mt-1">
          <input
            type={showConfirm ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Ulangi password baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`${inputCls} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={showConfirm ? "Sembunyikan konfirmasi password" : "Lihat konfirmasi password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-900"
          >
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </label>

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
        <KeyRound className="w-4 h-4" />
        {loading ? "Menyimpan..." : "Simpan Password Baru"}
      </button>

      <Link
        href="/admin"
        className={`${btnGhost} w-full inline-flex items-center justify-center`}
      >
        Kembali ke Dashboard
      </Link>
    </form>
  );
}
