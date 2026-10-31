import type { Metadata, Viewport } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";
import QueryProvider from "@/components/QueryProvider";
import { AppStoreProvider } from "@/lib/useAppStore";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title:
    "Kelompok Petani Kopi Merapi Bumi Handayani — Balerante | Specialty Roastery",
  description:
    "Website resmi Kelompok Petani Kopi Merapi Bumi Handayani Balerante — Katalog Kopi Arabika, Robusta, dan Liberika pilihan, Peta Sebaran Kesesuaian Lahan Balerante, dan Cerita Kopi.",
  keywords: [
    "Kelompok Petani Kopi Merapi Bumi Handayani",
    "Kopi Balerante Merapi",
    "Kopi Gunungkidul",
    "Kopi Lereng Merapi",
    "Arabika Nglanggeran",
    "Robusta Karst",
    "Liberika Nangka",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${poppins.variable} ${inter.variable}`}>
      <body className="bg-[#F6F4EC] text-[#564C3E] antialiased">
        <QueryProvider>
          <AppStoreProvider>
            <ClientLayout>{children}</ClientLayout>
          </AppStoreProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
