"use client";

import { usePathname } from "next/navigation";
import { useState, ReactNode } from "react";
import Sidebar from "./Sidebar";
import AuthGuard from "./AuthGuard";
import { Menu } from "lucide-react";
import { Toaster } from "react-hot-toast"; // <--- 1. IMPORT INI

export default function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginPage = pathname === "/login";

  return (
    <AuthGuard>
      {/* 2. TAMBAHKAN TOASTER DI SINI (Tidak mengganggu layout yang ada) */}
      <Toaster position="top-center" reverseOrder={false} />

      {isLoginPage ? (
        <main className="w-full min-h-screen bg-slate-50">{children}</main>
      ) : (
        <div className="flex min-h-screen bg-slate-50 relative overflow-x-hidden">
          {/* Sidebar */}
          <Sidebar
            mobileOpen={mobileMenuOpen}
            setMobileOpen={setMobileMenuOpen}
          />

          {/* Main Content Wrapper */}
          <main className="flex-1 w-full transition-all duration-300 print:ml-0 print:w-full ease-in-out">
            <div
              className={`flex flex-col min-h-screen transition-all duration-300
              ${
                /* LOGIK MARGIN (TETAP SEPERTI KODE ASLI ANDA): */
                "md:ml-[var(--sidebar-width)] ml-0"
              }`}
            >
              {/* MOBILE HEADER (TETAP SEPERTI KODE ASLI ANDA) */}
              <div className="md:hidden print:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMobileMenuOpen(true)}
                    className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md"
                  >
                    <Menu size={24} />
                  </button>
                  <span className="font-bold text-slate-800 text-sm truncate">
                    Koperasi Trisakti Bhakti
                  </span>
                </div>
              </div>

              {/* Konten Halaman */}
              <div className="flex-1">{children}</div>
            </div>
          </main>
        </div>
      )}
    </AuthGuard>
  );
}
