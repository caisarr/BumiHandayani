"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LogIn,
  UserPlus,
  KeyRound,
  Mail,
  Lock,
  User,
  ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAppStore();

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("pelanggan@kopibumihandayani.id");
  const [password, setPassword] = useState("kopihandayani123");
  const [nama, setNama] = useState("Raka Pratama");
  const [role, setRole] = useState<"customer" | "admin">("customer");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "forgot") {
      toast.success(
        `Tautan pemulihan kata sandi telah dikirim ke email ${email}`
      );
      setMode("login");
      return;
    }

    login(email, role, mode === "register" ? nama : undefined);
    if (role === "admin" || email.toLowerCase().includes("admin")) {
      router.push("/admin");
    } else {
      router.push("/profil");
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EC] py-14 px-4 flex items-center justify-center">
      <div className="coffee-panel border-2 border-[#B4AD78] max-w-md w-full p-8 sm:p-10 space-y-6 shadow-2xl">
        {/* Header Logo Kelompok Tani */}
        <div className="text-center space-y-2">
          <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-[#8E9C57] via-[#B4AD78] to-[#AC8B82] mx-auto shadow-lg">
            <img
              src="/logo-kbh.jpg"
              alt="Logo Kelompok Petani Kopi Merapi Bumi Handayani Balerante"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <h1 className="font-heading font-black text-2xl text-[#F6F4EC] uppercase tracking-wider pt-1">
            {mode === "login" && "Masuk ke Akun Anda"}
            {mode === "register" && "Registrasi Akun Baru"}
            {mode === "forgot" && "Lupa Kata Sandi"}
          </h1>
          <p className="text-xs text-[#B4AD78]">
            Kelompok Petani Kopi Merapi Bumi Handayani &bull; Balerante
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-[#463E32] border border-[#B4AD78]/50">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`py-2.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
              mode === "login"
                ? "bg-[#8E9C57] text-white"
                : "text-[#EFECE1] hover:text-white"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`py-2.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
              mode === "register"
                ? "bg-[#8E9C57] text-white"
                : "text-[#EFECE1] hover:text-white"
            }`}
          >
            Registrasi
          </button>
          <button
            type="button"
            onClick={() => setMode("forgot")}
            className={`py-2.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
              mode === "forgot"
                ? "bg-[#8E9C57] text-white"
                : "text-[#EFECE1] hover:text-white"
            }`}
          >
            Lupa Sandi
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1.5">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#564C3E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                  placeholder="Nama Lengkap Anda"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#564C3E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                placeholder="nama@email.com"
              />
            </div>
          </div>

          {mode !== "forgot" && (
            <div>
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#564C3E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          {mode !== "forgot" && (
            <div>
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] block mb-1.5">
                Masuk Sebagai (Role Akses PRD Bagian 2)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`p-3 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                    role === "customer"
                      ? "bg-[#8E9C57] text-white border-[#F6F4EC]"
                      : "bg-[#463E32] text-[#EFECE1] border-[#B4AD78]/50"
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole("admin");
                    setEmail("admin@kopibumihandayani.id");
                  }}
                  className={`p-3 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                    role === "admin"
                      ? "bg-[#AC8B82] text-white border-[#F6F4EC]"
                      : "bg-[#463E32] text-[#EFECE1] border-[#B4AD78]/50"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Kopi
                </button>
              </div>
            </div>
          )}

          <button type="submit" className="btn-ssg w-full py-3.5">
            {mode === "login" && (
              <>
                <LogIn className="w-4 h-4" /> Masuk Sekarang
              </>
            )}
            {mode === "register" && (
              <>
                <UserPlus className="w-4 h-4" /> Daftar Akun
              </>
            )}
            {mode === "forgot" && (
              <>
                <KeyRound className="w-4 h-4" /> Kirim Link Reset
              </>
            )}
          </button>
        </form>

        {/* Demo Quick Login */}
        <div className="pt-4 border-t border-[#B4AD78]/30 text-center space-y-2.5">
          <p className="text-[10px] text-[#B4AD78] font-extrabold uppercase tracking-[0.18em]">
            Akses Cepat Demo Satu Klik:
          </p>
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                login(
                  "pelanggan@kopibumihandayani.id",
                  "customer",
                  "Raka Pratama"
                );
                router.push("/profil");
              }}
              className="px-3.5 py-2 rounded-xl bg-[#463E32] border border-[#B4AD78] hover:bg-[#B4AD78] hover:text-[#564C3E] text-[11px] font-extrabold uppercase tracking-wider text-[#F6F4EC] cursor-pointer"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => {
                login(
                  "admin@kopibumihandayani.id",
                  "admin",
                  "Admin Bumi Handayani"
                );
                router.push("/admin");
              }}
              className="px-3.5 py-2 rounded-xl bg-[#AC8B82] border border-[#F6F4EC] hover:bg-[#8E9C57] text-[11px] font-extrabold uppercase tracking-wider text-white cursor-pointer"
            >
              Demo Admin CRUD
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
