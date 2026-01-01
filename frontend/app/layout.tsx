import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// Import komponen ClientLayout yang baru dibuat
import ClientLayout from "@/components/ClientLayout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Koperasi Trisakti Bhakti",
  description: "Sistem Akuntansi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} text-slate-900`}>
        {/* Panggil ClientLayout di sini */}
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
