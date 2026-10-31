"use client";

import { useState } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Heart,
  History,
  LogOut,
  Save,
  ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import ProductCard from "@/components/ProductCard";

export default function ProfilPage() {
  const { user, updateUser, logout, products, favorites, visitedIds } =
    useAppStore();

  const activeUser = user || {
    id: "guest-preview",
    nama: "Raka Pratama",
    email: "pelanggan@kopibumihandayani.id",
    foto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
    no_hp: "0813-8899-0011",
    alamat: "Jl. Kaliurang KM 7, Sleman, DI Yogyakarta",
    role: "customer" as const,
  };

  const [nama, setNama] = useState(activeUser.nama);
  const [email, setEmail] = useState(activeUser.email);
  const [noHp, setNoHp] = useState(activeUser.no_hp);
  const [alamat, setAlamat] = useState(activeUser.alamat);

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));
  const visitedProducts = visitedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ nama, email, no_hp: noHp, alamat });
  };

  return (
    <div className="min-h-screen bg-[#F6F4EC] text-[#564C3E] py-12 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Profile Card */}
        <div className="coffee-panel border-2 border-[#B4AD78] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Foto & Info Singkat */}
            <div className="lg:col-span-4 flex flex-col items-center text-center p-6 rounded-2xl bg-[#463E32] border border-[#B4AD78]/50 space-y-4">
              <img
                src={activeUser.foto}
                alt={activeUser.nama}
                className="w-28 h-28 rounded-full object-cover border-2 border-[#B4AD78]"
              />
              <div>
                <span className="px-3 py-1 rounded-full bg-[#8E9C57] text-white text-[10px] font-extrabold uppercase tracking-[0.18em]">
                  {activeUser.role === "admin"
                    ? "Administrator"
                    : "Customer Member"}
                </span>
                <h1 className="font-heading font-black text-xl text-[#F6F4EC] uppercase tracking-wider mt-2">
                  {activeUser.nama}
                </h1>
                <p className="text-xs text-[#B4AD78]">{activeUser.email}</p>
              </div>

              <div className="w-full pt-4 border-t border-[#B4AD78]/30 flex flex-col gap-2.5">
                {activeUser.role === "admin" && (
                  <Link
                    href="/admin"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#8E9C57] text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Buka Panel Admin
                  </Link>
                )}

                {user ? (
                  <button
                    onClick={logout}
                    className="w-full py-2.5 px-4 rounded-xl border border-[#AC8B82] bg-[#AC8B82] text-white hover:bg-[#B4AD78] hover:text-[#564C3E] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar (Logout)
                  </button>
                ) : (
                  <Link href="/login" className="btn-ssg w-full">
                    Login untuk Simpan Permanen
                  </Link>
                )}
              </div>
            </div>

            {/* Form Edit Data Profil */}
            <form
              onSubmit={handleSave}
              className="lg:col-span-8 space-y-5"
            >
              <div className="pb-3 border-b border-[#B4AD78]/40">
                <h2 className="font-heading font-black text-xl text-[#F6F4EC] uppercase tracking-wider">
                  Informasi Profil Pengguna
                </h2>
                <p className="text-xs text-[#B4AD78]">
                  Data kontak untuk mempermudah pemesanan kopi via WhatsApp
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] flex items-center gap-1.5 mb-1.5">
                    <User className="w-3.5 h-3.5 text-[#8E9C57]" /> Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] flex items-center gap-1.5 mb-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#8E9C57]" /> Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] flex items-center gap-1.5 mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#8E9C57]" /> Nomor
                    WhatsApp
                  </label>
                  <input
                    type="text"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#B4AD78] flex items-center gap-1.5 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8E9C57]" /> Alamat
                    Pengiriman
                  </label>
                  <input
                    type="text"
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F6F4EC] border border-[#B4AD78] text-sm text-[#564C3E] focus:outline-none focus:border-[#8E9C57]"
                  />
                </div>
              </div>

              <button type="submit" className="btn-ssg">
                <Save className="w-4 h-4" />
                Simpan Perubahan Profil
              </button>
            </form>
          </div>
        </div>

        {/* Daftar Produk Favorit */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-black text-xl text-[#564C3E] uppercase tracking-wider flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#AC8B82] fill-[#AC8B82]" />
              Daftar Produk Favorit ({favoriteProducts.length})
            </h2>
            <Link
              href="/favorit"
              className="text-xs font-extrabold uppercase tracking-wider text-[#8E9C57] hover:underline"
            >
              Kelola Favorit &rarr;
            </Link>
          </div>

          {favoriteProducts.length === 0 ? (
            <div className="bg-[#EFECE1] rounded-2xl border border-[#B4AD78] p-8 text-center text-sm text-[#564C3E]">
              Belum ada produk kopi di daftar favorit Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteProducts.slice(0, 3).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>

        {/* Riwayat Produk yang Pernah Dikunjungi */}
        <div className="space-y-5">
          <h2 className="font-heading font-black text-xl text-[#564C3E] uppercase tracking-wider flex items-center gap-2">
            <History className="w-5 h-5 text-[#8E9C57]" />
            Riwayat Produk yang Pernah Dikunjungi ({visitedProducts.length})
          </h2>

          {visitedProducts.length === 0 ? (
            <div className="bg-[#EFECE1] rounded-2xl border border-[#B4AD78] p-8 text-center text-sm text-[#564C3E]">
              Belum ada riwayat kunjungan produk. Silakan buka salah satu detail
              produk kopi di katalog.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visitedProducts.slice(0, 3).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
