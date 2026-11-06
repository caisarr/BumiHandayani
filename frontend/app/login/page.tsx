"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  LogIn,
  Mail,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "/admin";
  const redirectTarget = rawRedirect.startsWith("/") ? rawRedirect : "/admin";

  const { loginAdmin, user, siteSettings } = useAppStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Jika sudah login, langsung alihkan secara dinamis ke halaman tujuan
  useEffect(() => {
    if (user?.role === "admin") {
      router.push(redirectTarget);
    }
  }, [user, redirectTarget, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await loginAdmin(email, password);
      if (ok) {
        router.push(redirectTarget);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="coffee-panel border-2 border-[var(--earth-khaki)] max-w-md w-full p-7 sm:p-10 space-y-6 shadow-2xl">
      {/* Header Logo Kelompok Tani */}
      <div className="text-center space-y-2">
        <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-[var(--earth-olive)] via-[var(--earth-khaki)] to-[var(--earth-taupe)] mx-auto shadow-lg">
          <img
            src={siteSettings.header?.logoUrl || "/logo-kbh.jpg"}
            alt="Logo Kelompok Petani Kopi Merapi Bumi Handayani Balerante"
            className="w-full h-full rounded-full object-cover"
          />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 border border-[var(--earth-khaki)]/40 text-[10px] font-extrabold uppercase tracking-widest text-[var(--earth-khaki)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--earth-olive)]" />
          Portal Pengurus Resmi
        </span>
        <h1 className="font-heading font-black text-xl sm:text-2xl text-[var(--earth-cream)] uppercase tracking-wider pt-1">
          Login Admin Website
        </h1>
        <p className="text-xs text-[var(--earth-khaki)]">
          Kelompok Petani Kopi Merapi Bumi Handayani &bull; Balerante
        </p>
      </div>

      {user?.role === "admin" ? (
        <div className="bg-black/25 border border-[var(--earth-olive)] rounded-2xl p-5 text-center space-y-4">
          <p className="text-xs text-[var(--earth-cream)]">
            Anda sudah masuk sebagai{" "}
            <strong className="text-[var(--earth-khaki)]">{user.nama}</strong>{" "}
            ({user.email}).
          </p>
          <Link href={redirectTarget} className="btn-ssg w-full py-3">
            Lanjutkan ke Halaman Tujuan
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1.5">
              Email Admin
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--earth-umber)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none focus:border-[var(--earth-olive)]"
                placeholder="admin@kopibumihandayani.id"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--earth-khaki)] block mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--earth-umber)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 bg-[var(--earth-cream)] border border-[var(--earth-khaki)] text-sm text-[var(--earth-umber)] focus:outline-none focus:border-[var(--earth-olive)]"
                placeholder="Masukkan kata sandi admin"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--earth-umber)]/70 hover:text-[var(--earth-umber)] p-1 cursor-pointer"
                aria-label="Tampilkan Sandi"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-ssg w-full py-3.5 disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? "Memverifikasi..." : "Masuk ke Panel Admin"}
          </button>
        </form>
      )}

      <div className="pt-4 border-t border-[var(--earth-khaki)]/25 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--earth-khaki)] hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Halaman Publik
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[var(--earth-cream)] py-12 px-4 flex items-center justify-center">
      <Suspense
        fallback={
          <div className="w-9 h-9 border-3 border-[var(--earth-olive)] border-t-transparent rounded-full animate-spin" />
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
