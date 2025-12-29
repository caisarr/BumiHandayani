import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Koperasi Dapur MBG",
  description: "Sistem Akuntansi & POS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        {/* 1. Sidebar Fixed di Kiri */}
        <Sidebar />

        {/* 2. Konten Utama 
            - Margin left otomatis menyesuaikan variabel --sidebar-width dari komponen Sidebar
            - transition-all membuat efek geser halus saat sidebar collapse 
        */}
        <main
          className="min-h-screen transition-[margin] duration-300 ease-in-out p-0"
          style={{
            marginLeft: "var(--sidebar-width, 240px)", // Default 240px agar tidak jumping
          }}
        >
          {children}
        </main>
      </body>
    </html>
  );
}
