"use client"; // Wajib di baris paling atas

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import AuthGuard from "./AuthGuard";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Cek apakah sedang di halaman login agar Sidebar tidak muncul
  const isLoginPage = pathname === "/login";

  return (
    // Pasang Satpam di sini!
    <AuthGuard>
      {isLoginPage ? (
        // Tampilan KHUSUS Halaman Login (Tanpa Sidebar, Full Width)
        <main className="w-full min-h-screen bg-slate-50">{children}</main>
      ) : (
        // Tampilan Halaman Lain (Dashboard, dll) DENGAN Sidebar
        <div className="flex min-h-screen bg-slate-50">
          <Sidebar />
          <main
            className="flex-1 transition-[margin] duration-300 ease-in-out p-0 print:!ml-0 print:!p-0"
            // Margin kiri 240px agar tidak tertutup sidebar
            style={{ marginLeft: "240px" }}
          >
            {children}
          </main>
        </div>
      )}
    </AuthGuard>
  );
}
