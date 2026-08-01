"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
  Lock,
  User,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Smart login: jika tidak ada @, tambahkan @koperasi.internal
    const emailToSend = username.trim().includes("@")
      ? username.trim()
      : `${username.trim()}@koperasi.internal`;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailToSend,
        password,
      });

      if (error) throw error;

      if (data.session) {
        localStorage.removeItem("sb-access-token");
        sessionStorage.setItem("sb-access-token", data.session.access_token);
        router.push("/role-select");
      }
    } catch (err: any) {
      setError("Username/email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  return (
    // Background Utama Gelap (#0d1117) sesuai Sidebar
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#0d1117] font-sans text-slate-300">
      {/* --- BACKGROUND DECORATION (Dark Glow) --- */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Efek cahaya biru samar di pojok */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#1f6feb]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[120px]" />
      </div>

      {/* --- MAIN CARD --- */}
      <div
        className={`
          relative z-10 w-full max-w-[400px] mx-4
          bg-[#161b22]/90 backdrop-blur-md      /* Card surface sedikit lebih terang */
          border border-slate-800               /* Border gelap */
          shadow-2xl shadow-black/50
          rounded-2xl p-8
          transform transition-all duration-700 ease-out
          ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
        `}
      >
        {/* Header Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-[#1f6feb] text-white shadow-lg shadow-blue-900/30 mb-4">
            <ShieldCheck size={28} strokeWidth={2} />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Koperasi Trisakti Bhakti
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Silakan login untuk melanjutkan
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-3 rounded-lg bg-red-900/20 border border-red-900/50 text-red-400 text-sm flex items-center gap-3 animate-in fade-in">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Username / Email Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">
              Username / Email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-slate-500 group-focus-within:text-[#58a6ff] transition-colors" />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                // Input gelap dengan border slate-700
                className="block w-full pl-10 pr-4 py-2.5 bg-[#0d1117] border border-slate-700 rounded-lg text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-[#1f6feb] focus:ring-1 focus:ring-[#1f6feb] transition-all text-sm"
                placeholder="Username dapur atau email koperasi"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">
              Password
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-[#58a6ff] transition-colors" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-10 py-2.5 bg-[#0d1117] border border-slate-700 rounded-lg text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-[#1f6feb] focus:ring-1 focus:ring-[#1f6feb] transition-all text-sm"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            // Tombol menggunakan warna biru aksen sidebar (#1f6feb)
            className="group w-full flex justify-center items-center gap-2 py-2.5 px-4 mt-2 border border-transparent rounded-lg text-sm font-semibold text-white bg-[#1f6feb] hover:bg-[#1a5ecc] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1f6feb] focus:ring-offset-[#0d1117] shadow-lg shadow-blue-900/20 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              <>
                Masuk
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Koperasi System. Secure Access.
          </p>
        </div>
      </div>
    </div>
  );
}
