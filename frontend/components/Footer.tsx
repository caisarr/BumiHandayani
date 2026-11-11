"use client";

import Link from "next/link";
import { MapPin, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { PARTNER_LOGOS } from "@/lib/coffeeData";

export default function Footer() {
  const { openWhatsApp, siteSettings } = useAppStore();

  const headerCfg = siteSettings.header;
  const footerCfg = siteSettings.footer;
  const partnerLogos =
    siteSettings.partnerLogos && siteSettings.partnerLogos.length > 0
      ? siteSettings.partnerLogos
      : PARTNER_LOGOS;

  return (
    <footer className="bg-[var(--earth-umber)] text-[var(--earth-cream)] border-t-2 border-[var(--earth-khaki)]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-10 border-b border-[var(--earth-khaki)]/25">
          {/* 1. Brand & Info Kelompok Tani (5 Cols) */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-3">
              <img
                src={headerCfg?.logoUrl || "/logo-kbh.jpg"}
                alt={headerCfg?.brandTitle || "Logo Kopi Bumi Handayani"}
                className="w-11 h-11 rounded-full object-cover border border-[var(--earth-khaki)]"
              />
              <div>
                <h3 className="font-heading font-black text-sm uppercase tracking-wider text-[var(--earth-cream)] leading-tight">
                  {headerCfg?.brandTitle || "KOPI MERAPI BUMI HANDAYANI"}
                </h3>
                <p className="text-[10px] uppercase tracking-widest text-[var(--earth-khaki)] font-bold">
                  {headerCfg?.brandSubtitle ||
                    "Kelompok Petani • Desa Balerante"}
                </p>
              </div>
            </div>
            <p className="text-xs text-[var(--earth-cream)]/80 leading-relaxed max-w-sm">
              {footerCfg?.description ||
                "Biji kopi sangrai (roastbean) dan bubuk segar hasil petik merah petani lereng vulkanik Gunung Merapi, Desa Balerante, Kec. Kemalang, Kab. Klaten."}
            </p>
          </div>

          {/* 2. Menu Halaman (3 Cols) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-widest text-[var(--earth-khaki)]">
              Menu Halaman
            </h4>
            <ul className="space-y-2 text-xs font-semibold uppercase tracking-wider text-[var(--earth-cream)]/85">
              <li>
                <Link
                  href="/"
                  className="hover:text-[var(--earth-khaki)] transition-colors"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-[var(--earth-khaki)] transition-colors"
                >
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link
                  href="/peta"
                  className="hover:text-[var(--earth-khaki)] transition-colors"
                >
                  Peta Sebaran Lahan
                </Link>
              </li>
              <li>
                <Link
                  href="/cerita"
                  className="hover:text-[var(--earth-khaki)] transition-colors"
                >
                  Cerita &amp; Panen
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. Kontak & Pesanan (4 Cols) */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-widest text-[var(--earth-khaki)]">
              Sekretariat &amp; Order
            </h4>
            <div className="space-y-2 text-xs text-[var(--earth-cream)]/85">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[var(--earth-olive)] shrink-0 mt-0.5" />
                <span>
                  {footerCfg?.address ||
                    "Desa Balerante, Kec. Kemalang, Kab. Klaten, Jawa Tengah"}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[var(--earth-khaki)] shrink-0" />
                <span>{footerCfg?.email || "kopibumihandayani.com"}</span>
              </p>
            </div>

            <div className="pt-1">
              <button
                onClick={() => openWhatsApp(siteSettings.whatsappDefaultMessage)}
                className="px-4 py-2.5 rounded-xl bg-[var(--earth-olive)] hover:opacity-90 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                Pesan via WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Dedicated Institutional & Partner Section */}
        <div className="pt-10 pb-8 border-b border-[var(--earth-khaki)]/25">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[var(--earth-khaki)] block mb-1">
              DIKTISAINTEK BERDAMPAK &bull; PENGABDIAN KEPADA MASYARAKAT
            </span>
            <h4 className="font-heading font-black text-sm sm:text-base uppercase tracking-wider text-[var(--earth-cream)]">
              Didukung &amp; Dikolaborasikan Bersama
            </h4>
            <p className="text-xs text-[var(--earth-cream)]/75 mt-1">
              Pengabdian Tim Universitas Negeri Semarang (UNNES) didanai oleh Ditjen Risbang melalui BIMA Kemendiktisaintek (Diktisaintek Berdampak) &bull; Bersama Pemerintah Kabupaten Klaten dan Kelompok Tani Kopi Merapi Bumi Handayani Balerante.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 max-w-5xl mx-auto items-start">
            {partnerLogos.map((p) => (
              <div
                key={p.id}
                className="bg-transparent flex flex-col items-center justify-center text-center gap-2 group transition-transform duration-300 hover:scale-105"
              >
                <div className="h-12 sm:h-14 flex items-center justify-center w-full">
                  <img
                    src={p.src}
                    alt={p.name}
                    className="max-h-full max-w-[120px] sm:max-w-[130px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="w-full">
                  <span
                    className="text-[11px] font-extrabold text-[var(--earth-cream)] uppercase tracking-wide block truncate"
                    title={p.name}
                  >
                    {p.shortName}
                  </span>
                  <span
                    className="text-[10px] text-[var(--earth-khaki)] block truncate"
                    title={p.role}
                  >
                    {p.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright & Admin link */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[var(--earth-khaki)]/90">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            {footerCfg?.copyrightText ||
              "Kopi Merapi Bumi Handayani • Desa Balerante."}
          </p>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 hover:text-[var(--earth-cream)] transition text-[10px] uppercase font-bold tracking-widest"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Panel Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
