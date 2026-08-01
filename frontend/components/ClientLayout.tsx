"use client";

import { usePathname } from "next/navigation";
import { useState, ReactNode } from "react";
import Sidebar from "./Sidebar";
import AuthGuard from "./AuthGuard";
import { Menu } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "framer-motion";
import NotificationBell from "./NotificationBell";

export default function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginPage = pathname === "/login";

  return (
    <AuthGuard>
      {/* Sembunyikan notifikasi toast saat print agar tidak ikut tercetak */}
      <div className="print:hidden">
        <Toaster position="top-center" />
      </div>

      {isLoginPage ? (
        <main className="w-full min-h-screen bg-transparent">{children}</main>
      ) : (
        <div className="flex min-h-screen bg-transparent relative overflow-x-hidden">
          {/* Sidebar */}
          <Sidebar
            mobileOpen={mobileMenuOpen}
            setMobileOpen={setMobileMenuOpen}
          />

          {/* Main Content Wrapper */}
          <main className="flex-1 w-full transition-all duration-300 ease-in-out print:!m-0 print:!p-0 print:!w-full">
            <div
              className={`flex flex-col min-h-screen transition-all duration-300
              ${
                /* PERBAIKAN: Tambahkan print:!ml-0 agar margin sidebar hilang saat print */
                "md:ml-[var(--sidebar-width)] ml-0 print:!ml-0 print:!w-full print:!max-w-none"
              }`}
            >
              {/* MOBILE HEADER */}
              <div className="md:hidden print:hidden flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 shadow-sm">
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
                <NotificationBell />
              </div>

              {/* DESKTOP FLOATING NOTIFICATION BELL */}
              <div className="hidden md:block fixed top-6 right-8 z-30 print:hidden">
                <NotificationBell />
              </div>

              {/* Konten Halaman */}
              <div className="flex-1 w-full min-w-0 bg-transparent overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={pathname}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="h-full"
                  >
                    {children}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </main>
        </div>
      )}
    </AuthGuard>
  );
}
