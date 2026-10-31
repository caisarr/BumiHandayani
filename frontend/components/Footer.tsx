"use client";

import Link from "next/link";
import { MapPin, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

export default function Footer() {
  const { openWhatsApp } = useAppStore();

  return (
    <footer className="bg-[#463E32] text-[#F6F4EC] border-t-2 border-[#B4AD78]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-10 border-b border-[#B4AD78]/25">
          {/* 1. Brand & Info Kelompok Tani (5 Cols) */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-3">
              <img
                src="/logo-kbh.jpg"
                alt="Logo Kopi Bumi Handayani"
                className="w-11 h-11 rounded-full object-cover border border-[#B4AD78]"
              />
              <div>
                <h3 className="font-heading font-black text-sm uppercase tracking-wider text-[#F6F4EC] leading-tight">
                  KOPI MERAPI BUMI HANDAYANI
                </h3>
                <p className="text-[10px] uppercase tracking-widest text-[#B4AD78] font-bold">
                  Kelompok Petani &bull; Desa Balerante
                </p>
              </div>
            </div>
            <p className="text-xs text-[#EFECE1]/80 leading-relaxed max-w-sm">
              Biji kopi sangrai (roastbean) dan bubuk segar hasil petik merah
              petani lereng vulkanik Gunung Merapi, Desa Balerante, Kec. Kemalang,
              Kab. Klaten.
            </p>
          </div>

          {/* 2. Menu Halaman (3 Cols) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-widest text-[#B4AD78]">
              Menu Halaman
            </h4>
            <ul className="space-y-2 text-xs font-semibold uppercase tracking-wider text-[#F6F4EC]/85">
              <li>
                <Link href="/" className="hover:text-[#B4AD78] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-[#B4AD78] transition-colors"
                >
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link
                  href="/peta"
                  className="hover:text-[#B4AD78] transition-colors"
                >
                  Peta Sebaran Lahan
                </Link>
              </li>
              <li>
                <Link
                  href="/cerita"
                  className="hover:text-[#B4AD78] transition-colors"
                >
                  Cerita &amp; Panen
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Kontak & Pesanan (4 Cols) */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-widest text-[#B4AD78]">
              Sekretariat &amp; Order
            </h4>
            <div className="space-y-2 text-xs text-[#EFECE1]/85">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#8E9C57] shrink-0 mt-0.5" />
                <span>Desa Balerante, Kec. Kemalang, Kab. Klaten, Jawa Tengah</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#B4AD78] shrink-0" />
                <span>kopibumihandayani.com</span>
              </p>
            </div>

            <div className="pt-1">
              <button
                onClick={() => openWhatsApp()}
                className="px-4 py-2.5 rounded-xl bg-[#8E9C57] hover:bg-[#7b8949] text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                Pesan via WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Admin link */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#B4AD78]/90">
          <p>
            &copy; {new Date().getFullYear()} Kopi Merapi Bumi Handayani &bull; Desa
            Balerante.
          </p>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 hover:text-[#F6F4EC] transition text-[10px] uppercase font-bold tracking-widest"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Panel Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
