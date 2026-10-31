"use client";

import Link from "next/link";
import { MapPin, Mail, Phone, Instagram, ArrowUpRight } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

export default function Footer() {
  const { openWhatsApp } = useAppStore();

  return (
    <footer className="bg-[#564C3E] text-[#F6F4EC] border-t-4 border-[#8E9C57]">
      {/* Makmur Jaya High-Contrast Inline Roastery Banner in Dusty Rose-Taupe (#AC8B82) & Khaki (#B4AD78) */}
      <div className="bg-[#AC8B82] border-b-2 border-[#B4AD78] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#564C3E] text-[#B4AD78] text-[10px] font-extrabold uppercase tracking-[0.22em] mb-2">
              DIRECT TRADE &bull; KELOMPOK PETANI KOPI MERAPI BUMI HANDAYANI
            </span>
            <h3 className="font-heading font-black text-xl sm:text-2xl text-white uppercase tracking-wider">
              Pesan Langsung Roastbean &amp; Green Bean dari Petani Balerante &amp; Gunungkidul
            </h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
            <button onClick={() => openWhatsApp()} className="btn-ssg">
              Hubungi Kelompok Tani via WA
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <Link
              href="/products"
              className="px-6 py-3 rounded-xl border-2 border-[#564C3E] bg-[#564C3E] text-[#F6F4EC] hover:bg-[#B4AD78] hover:text-[#564C3E] font-heading font-extrabold text-xs uppercase tracking-[0.14em] transition-colors"
            >
              Lihat Katalog Lengkap
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#B4AD78]/30">
          {/* 1. Official Logo & Deskripsi */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-kbh.jpg"
                alt="Logo Kelompok Petani Kopi Merapi Bumi Handayani Balerante"
                className="w-14 h-14 rounded-full object-cover border-2 border-[#B4AD78] shadow-md"
              />
              <div>
                <h3 className="font-heading font-black text-sm uppercase tracking-[0.12em] text-[#F6F4EC] leading-tight">
                  KOPI MERAPI BUMI HANDAYANI
                </h3>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B4AD78] font-extrabold mt-0.5">
                  Kelompok Petani &bull; Balerante
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#EFECE1]/85 leading-relaxed">
              Menghadirkan cita rasa kopi lereng vulkanik Gunung Merapi
              (Balerante) dan perbukitan karst Bumi Handayani (Gunungkidul).
              Dipetik merah 100% dan diolah langsung oleh kelompok tani.
            </p>
          </div>

          {/* 2. Navigasi Sitemap */}
          <div>
            <h4 className="font-heading font-extrabold text-xs uppercase tracking-[0.2em] text-[#B4AD78] mb-5">
              Navigasi Utama
            </h4>
            <ul className="space-y-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F6F4EC]">
              <li>
                <Link href="/" className="hover:text-[#8E9C57] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-[#8E9C57] transition-colors"
                >
                  Katalog Produk Kopi
                </Link>
              </li>
              <li>
                <Link
                  href="/peta"
                  className="hover:text-[#8E9C57] transition-colors"
                >
                  Peta Sebaran Kebun
                </Link>
              </li>
              <li>
                <Link
                  href="/cerita"
                  className="hover:text-[#8E9C57] transition-colors"
                >
                  Cerita &amp; Proses Panen
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Alamat & Kontak */}
          <div>
            <h4 className="font-heading font-extrabold text-xs uppercase tracking-[0.2em] text-[#B4AD78] mb-5">
              Sentra Kebun &amp; Roastery
            </h4>
            <ul className="space-y-3.5 text-xs text-[#EFECE1] leading-relaxed">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8E9C57] shrink-0 mt-0.5" />
                <span>
                  Sekretariat Kelompok Petani Kopi Merapi Bumi Handayani: Desa
                  Balerante, Lereng Merapi &amp; Sentra Wonosari, Gunungkidul,
                  DI Yogyakarta
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#B4AD78] shrink-0" />
                <a
                  href="mailto:halo@kopibumihandayani.id"
                  className="hover:text-[#B4AD78] transition-colors"
                >
                  halo@kopibumihandayani.id
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#AC8B82] shrink-0" />
                <button
                  onClick={() => openWhatsApp()}
                  className="hover:text-[#B4AD78] transition-colors text-left font-semibold cursor-pointer"
                >
                  +62 812-2700-9988 (WhatsApp Direct)
                </button>
              </li>
              <li className="flex items-center gap-3">
                <Instagram className="w-4 h-4 text-[#B4AD78] shrink-0" />
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#B4AD78] transition-colors"
                >
                  @kopibumihandayani.balerante
                </a>
              </li>
            </ul>
          </div>

          {/* 4. Jam Operasional & Pemesanan */}
          <div>
            <h4 className="font-heading font-extrabold text-xs uppercase tracking-[0.2em] text-[#B4AD78] mb-5">
              Direct Order Kelompok Tani
            </h4>
            <p className="text-xs text-[#EFECE1]/85 mb-5 leading-relaxed">
              Pemesanan biji sangrai (whole bean), bubuk seduh sesuai gilingan,
              maupun green bean kolaborasi Kelompok Tani Balerante dilayani
              langsung via WhatsApp.
            </p>
            <button
              onClick={() => openWhatsApp()}
              className="w-full py-3.5 px-5 rounded-xl border-2 border-[#8E9C57] bg-[#8E9C57] hover:bg-[#B4AD78] hover:border-[#B4AD78] text-white hover:text-[#564C3E] font-heading font-extrabold text-xs uppercase tracking-[0.15em] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Phone className="w-4 h-4" />
              Chat Penjual via WhatsApp
            </button>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-[0.14em] text-[#B4AD78]">
          <p>
            &copy; {new Date().getFullYear()} KELOMPOK PETANI KOPI MERAPI BUMI
            HANDAYANI — BALERANTE.
          </p>
          <p>PASTEL EARTH TONE &bull; SPECIALTY ROASTERY PORTAL</p>
        </div>
      </div>
    </footer>
  );
}
