"use client"; // Wajib di baris paling atas

import { usePathname } from "next/navigation";
import { useState, ReactNode } from "react";
import Sidebar from "./Sidebar";
import AuthGuard from "./AuthGuard";
import { Menu } from "lucide-react"; // Import icon menu

export default function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // State untuk mengontrol sidebar di mode mobile/split screen
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginPage = pathname === "/login";

  return (
    <AuthGuard>
      {isLoginPage ? (
        <main className="w-full min-h-screen bg-slate-50">{children}</main>
      ) : (
        <div className="flex min-h-screen bg-slate-50 relative">
          {/* Kirim props state ke Sidebar */}
          <Sidebar
            mobileOpen={mobileMenuOpen}
            setMobileOpen={setMobileMenuOpen}
          />

          {/* Main Content */}
          <main
            className="flex-1 transition-[margin] duration-300 ease-in-out p-0 print:!ml-0 print:!p-0 w-full"
            // Hapus style margin hardcode. Ganti dengan class Tailwind responsif.
            // md:ml-[var(--sidebar-width)] -> Margin hanya aktif di layar medium ke atas (Desktop)
            // ml-0 -> Margin 0 di layar kecil (Mobile/Split Screen)
            style={{}} // Kosongkan inline style, kita pakai class di bawah
          >
            <div
              className={`flex flex-col min-h-screen md:ml-[var(--sidebar-width)] ml-0 transition-[margin] duration-300`}
            >
              {/* MOBILE HEADER: Hanya muncul di layar kecil (md:hidden) */}
              <div className="md:hidden print:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMobileMenuOpen(true)}
                    className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md"
                  >
                    <Menu size={24} />
                  </button>
                  <span className="font-bold text-slate-800">
                    Koperasi Trisakti Bhakti
                  </span>
                </div>
              </div>

              {/* Konten Halaman */}
              {children}
            </div>
          </main>
        </div>
      )}
    </AuthGuard>
  );
}
