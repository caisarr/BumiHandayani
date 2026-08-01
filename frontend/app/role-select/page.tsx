"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ALL_ROLES,
  setSelectedRole,
  setDapurSession,
  isKoperasiAccount,
  isDapurAccount,
  RoleName,
} from "@/lib/useRole";
import { Loader2, ShieldCheck, LogOut } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";

export default function RoleSelectPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState<RoleName | null>(null);

  useEffect(() => {
    const initUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/login"); return; }

      const email = user.email || "";
      setUserEmail(email);

      // Jika akun dapur (@koperasi.internal): auto-assign role dan redirect
      if (isDapurAccount(email)) {
        try {
          // Fetch contacts untuk ambil default_role dan contact info
          const res = await api.get("/contacts");
          const contacts: any[] = res.data || [];
          const match = contacts.find(
            (c: any) => c.email && c.email.toLowerCase() === email.toLowerCase()
          );

          const defaultRole = (match?.default_role as RoleName) || "pic_dapur";
          setSelectedRole(defaultRole);

          if (match) {
            setDapurSession(match.id, match.name);
          }

          if (defaultRole === "pic_dapur") {
            router.replace("/dapur/dashboard");
          } else {
            router.replace("/");
          }
          return;
        } catch {
          // Fallback: tetap set role pic_dapur
          setSelectedRole("pic_dapur");
          router.replace("/dapur/dashboard");
          return;
        }
      }

      setLoading(false);
    };

    initUser();
  }, [router]);

  const isKoperasi = isKoperasiAccount(userEmail);
  const availableRoles = isKoperasi
    ? ALL_ROLES
    : ALL_ROLES.filter((r) => !r.privileged);

  const handleSelect = (roleName: RoleName) => {
    setSelecting(roleName);
    setSelectedRole(roleName);
    setTimeout(() => router.replace("/"), 300);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0d1117]">
        <Loader2 className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center p-6 font-sans">
      {/* Glow background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-violet-900/20 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-900/40 mb-4">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-black text-white">Pilih Role Anda</h1>
          <p className="text-slate-400 text-sm mt-1">
            Login sebagai <span className="text-slate-200 font-medium">{userEmail}</span>
          </p>
          {!isKoperasi && (
            <div className="mt-3 inline-flex items-center gap-2 bg-amber-900/30 border border-amber-700/40 text-amber-400 text-xs px-4 py-2 rounded-full">
              Role terbatas — login dengan akun koperasi untuk akses penuh
            </div>
          )}
          {isKoperasi && (
            <div className="mt-3 inline-flex items-center gap-2 bg-emerald-900/30 border border-emerald-700/40 text-emerald-400 text-xs px-4 py-2 rounded-full">
              ✓ Akun Koperasi — semua role tersedia
            </div>
          )}
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {availableRoles.map((roleDef) => (
            <button
              key={roleDef.name}
              onClick={() => handleSelect(roleDef.name)}
              disabled={selecting !== null}
              className={`relative group text-left p-5 rounded-2xl border transition-all duration-200 overflow-hidden
                ${selecting === roleDef.name
                  ? "border-white/30 scale-95"
                  : "border-white/10 hover:border-white/30 hover:scale-[1.02]"
                }
                bg-gradient-to-br ${roleDef.color} bg-opacity-20
              `}
            >
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-all" />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-black text-white text-base">{roleDef.display}</p>
                  {selecting === roleDef.name && (
                    <Loader2 size={16} className="animate-spin text-white/70" />
                  )}
                  {roleDef.privileged && (
                    <span className="text-[10px] bg-white/20 text-white/80 px-2 py-0.5 rounded-full font-bold">
                      KOPERASI
                    </span>
                  )}
                </div>
                <p className="text-white/60 text-xs leading-relaxed">
                  {roleDef.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Logout */}
        <div className="text-center">
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm transition"
          >
            <LogOut size={14} /> Keluar dari akun ini
          </button>
        </div>
      </div>
    </div>
  );
}
