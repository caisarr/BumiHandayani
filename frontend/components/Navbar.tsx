"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Coffee,
  Heart,
  MapPin,
  BookOpen,
  ShoppingBag,
  Menu,
  X,
  MessageCircle,
  ShieldCheck,
  User,
  LogIn,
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
    <header className="sticky top-0 z-40 w-full bg-[#564C3E]/95 backdrop-blur-md border-b border-[#B4AD78]/40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <img
            src="/logo-kbh.jpg"
            alt="Logo Kopi Merapi Bumi Handayani"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-[#B4AD78] shadow-xs group-hover:scale-105 transition-transform"
          />
          <div className="min-w-0">
            <span className="font-heading font-black text-xs sm:text-sm text-[#F6F4EC] tracking-wider uppercase block leading-tight truncate">
              KOPI BUMI HANDAYANI
            </span>
            <span className="text-[10px] text-[#B4AD78] font-bold tracking-widest uppercase block truncate">
              Desa Balerante &bull; Merapi
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-extrabold uppercase tracking-widest py-1.5 transition-colors relative ${
                  active
                    ? "text-[#B4AD78]"
                    : "text-[#F6F4EC]/90 hover:text-[#B4AD78]"
                }`}
              >
                {item.name}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8E9C57] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Action: Favorit & WhatsApp */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/favorit"
            className="relative p-2 rounded-xl text-[#F6F4EC]/85 hover:text-white hover:bg-[#463E32] transition"
            title="Kopi Favorit"
            aria-label="Kopi Favorit"
          >
            <Heart className="w-4 h-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#8E9C57] text-white text-[9px] font-black flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => openWhatsApp()}
            className="px-3.5 py-2 rounded-xl bg-[#8E9C57] hover:bg-[#7b8949] text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Order WA
          </button>
        </div>

        {/* Mobile Header Buttons */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/favorit"
            className="relative p-2 rounded-xl text-[#F6F4EC] bg-[#463E32] border border-[#B4AD78]/40"
            aria-label="Kopi Favorit"
          >
            <Heart className="w-4 h-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#8E9C57] text-white text-[9px] font-black flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl bg-[#8E9C57] text-white"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (Simpel & Rapi) */}
      {mobileOpen && (
        <div className="md:hidden bg-[#463E32] border-t border-[#B4AD78]/30 px-5 py-4 space-y-1 animate-in fade-in slide-in-from-top-2 duration-150">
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
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? "bg-[#8E9C57] text-white"
                    : "text-[#F6F4EC] hover:bg-[#564C3E]"
                }`}
              >
                <Icon className="w-4 h-4 text-[#B4AD78]" />
                {item.name}
              </Link>
            );
          })}

          <div className="pt-3 mt-2 border-t border-[#B4AD78]/25 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileOpen(false);
                openWhatsApp();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#8E9C57] text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Hubungi via WhatsApp
            </button>

            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 py-2 text-[11px] font-bold uppercase tracking-wider text-[#B4AD78] hover:text-white"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Kelola Data (Admin)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
