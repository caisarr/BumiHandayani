"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Coffee,
  Heart,
  MapPin,
  BookOpen,
  Users,
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
  LogIn,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

const NAV_LINKS = [
  { name: "Beranda", href: "/", icon: Coffee },
  { name: "Produk", href: "/products", icon: ShoppingBag },
  { name: "Peta Sebaran", href: "/peta", icon: MapPin },
  { name: "Cerita Kopi", href: "/cerita", icon: BookOpen },
];

export default function Navbar() {
  const pathname = usePathname();
  const { favorites, user, openWhatsApp } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#564C3E]/95 backdrop-blur-md border-b-2 border-[#B4AD78] shadow-md">
      {/* Top Earth Tone Ticker Bar (#8E9C57 & #AC8B82) */}
      <div className="bg-[#8E9C57] border-b border-[#B4AD78]/50 text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#F6F4EC] py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 font-extrabold truncate">
            <Sparkles className="w-3.5 h-3.5 text-[#F6F4EC] shrink-0" />
            <span>
              KELOMPOK PETANI KOPI MERAPI BUMI HANDAYANI &bull; BALERANTE
            </span>
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#564C3E] text-[#B4AD78] font-black text-[10px] tracking-[0.18em] shrink-0">
            100% PETIK MERAH &bull; LERENG MERAPI &amp; GUNUNGKIDUL
          </span>
        </div>
      </div>

      {/* Main Header (#564C3E Deep Earth Umber) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Official Logo Kelompok Tani Bumi Handayani Balerante */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 group shrink-0 max-w-[72%] sm:max-w-none">
          <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-full p-0.5 bg-gradient-to-tr from-[#8E9C57] via-[#B4AD78] to-[#AC8B82] shadow-md group-hover:scale-105 transition-transform duration-200 shrink-0">
            <img
              src="/logo-kbh.jpg"
              alt="Logo Kelompok Petani Kopi Merapi Bumi Handayani Balerante"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <span className="font-heading font-black text-xs sm:text-base text-[#F6F4EC] tracking-[0.08em] sm:tracking-[0.12em] uppercase block leading-tight truncate">
              KOPI MERAPI BUMI HANDAYANI
            </span>
            <span className="text-[9px] sm:text-[10px] text-[#B4AD78] font-extrabold tracking-[0.15em] sm:tracking-[0.2em] uppercase block mt-0.5 truncate">
              Kelompok Petani &bull; Balerante
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-xs font-extrabold uppercase tracking-[0.15em] transition-colors duration-200 ${
                  active
                    ? "text-[#B4AD78]"
                    : "text-[#F6F4EC] hover:text-[#B4AD78]"
                }`}
              >
                {item.name}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#8E9C57]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: WhatsApp, Favorit, Admin, Login/Profil */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            onClick={() => openWhatsApp()}
            className="px-3.5 py-2 rounded-xl border border-[#B4AD78] bg-[#8E9C57] hover:bg-[#B4AD78] text-white hover:text-[#564C3E] text-[11px] font-extrabold uppercase tracking-widest transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Hubungi via WhatsApp"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Direct WA
          </button>

          <Link
            href="/favorit"
            className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors duration-200 ${
              pathname === "/favorit"
                ? "bg-[#AC8B82] text-white border-[#F6F4EC]"
                : "bg-[#463E32] text-[#F6F4EC] border-[#B4AD78]/60 hover:border-[#AC8B82] hover:bg-[#AC8B82]"
            }`}
            title="Produk Favorit"
          >
            <Heart className="w-4 h-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#8E9C57] text-white text-[10px] font-black flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link
            href="/admin"
            className={`px-3.5 py-2.5 rounded-xl border text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition-colors duration-200 ${
              pathname.startsWith("/admin")
                ? "bg-[#B4AD78] text-[#564C3E] border-[#B4AD78]"
                : "bg-[#463E32] text-[#F6F4EC] border-[#B4AD78]/60 hover:border-[#B4AD78] hover:text-[#B4AD78]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#8E9C57]" />
            Admin
          </Link>

          {user ? (
            <Link
              href="/profil"
              className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full bg-[#463E32] border border-[#B4AD78] text-[#F6F4EC] transition-all duration-200"
            >
              <img
                src={user.foto}
                alt={user.nama}
                className="w-7 h-7 rounded-full object-cover border border-[#B4AD78]"
              />
              <span className="text-xs font-extrabold uppercase tracking-wider max-w-[110px] truncate text-[#B4AD78]">
                {user.nama.split(" ")[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2.5 rounded-xl border-2 border-[#B4AD78] bg-[#AC8B82] text-white hover:bg-[#B4AD78] hover:text-[#564C3E] text-xs font-extrabold uppercase tracking-[0.14em] flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/favorit"
            className="relative w-10 h-10 rounded-xl bg-[#463E32] text-[#F6F4EC] border border-[#B4AD78] flex items-center justify-center"
          >
            <Heart className="w-4 h-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#8E9C57] text-white text-[10px] font-black flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="w-10 h-10 rounded-xl bg-[#8E9C57] border border-[#B4AD78] text-white flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#564C3E] border-b-2 border-[#B4AD78] px-5 pt-4 pb-8 space-y-2 shadow-2xl">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-b border-[#B4AD78]/25 text-xs font-extrabold uppercase tracking-[0.18em] transition-all ${
                  active
                    ? "text-[#564C3E] bg-[#B4AD78]"
                    : "text-[#F6F4EC] hover:text-[#B4AD78]"
                }`}
              >
                <Icon className="w-4 h-4 text-[#8E9C57]" />
                {item.name}
              </Link>
            );
          })}
          <div className="pt-4 flex flex-col gap-2.5">
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#B4AD78] bg-[#463E32] text-xs font-extrabold uppercase tracking-widest text-[#F6F4EC]"
            >
              <ShieldCheck className="w-4 h-4 text-[#8E9C57]" />
              Panel Admin (Kelola Data)
            </Link>
            {user ? (
              <Link
                href="/profil"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#8E9C57] text-white text-xs font-extrabold uppercase tracking-widest"
              >
                <User className="w-4 h-4" />
                Profil Saya ({user.nama})
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#AC8B82] text-white text-xs font-extrabold uppercase tracking-widest"
              >
                <LogIn className="w-4 h-4" />
                Masuk / Daftar Akun
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
