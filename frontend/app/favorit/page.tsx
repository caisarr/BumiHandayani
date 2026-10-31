"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import ProductCard from "@/components/ProductCard";

export default function FavoritPage() {
  const { products, favorites, toggleFavorite } = useAppStore();

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="min-h-screen bg-[#F6F4EC] text-[#564C3E] pb-20">
      {/* Header Banner */}
      <div className="relative bg-[#564C3E] border-b-4 border-[#B4AD78] py-16 overflow-hidden">
        <img
          src="/hero.jpg"
          alt="Produk Favorit"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#564C3E] via-[#564C3E]/80 to-[#564C3E]/50" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#AC8B82] text-white text-[10px] font-extrabold uppercase tracking-[0.24em] mb-4">
            <Heart className="w-3.5 h-3.5 fill-white text-white" />
            DAFTAR SIMPANAN PRIBADI
          </span>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#F6F4EC] uppercase tracking-[0.06em]">
            Kopi Favorit Saya
          </h1>
          <div className="flex items-center justify-center gap-2 my-4">
            <span className="w-12 h-[3px] bg-[#8E9C57]" />
            <span className="w-12 h-[3px] bg-[#B4AD78]" />
            <span className="w-12 h-[3px] bg-[#AC8B82]" />
          </div>
          <p className="text-sm sm:text-base text-[#EFECE1] max-w-xl mx-auto">
            Daftar kopi pilihan Kelompok Petani Kopi Merapi Bumi Handayani yang
            Anda simpan untuk dipesan kembali kapan saja melalui WhatsApp.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {favoriteProducts.length === 0 ? (
          <div className="coffee-panel border-2 border-[#B4AD78] p-14 text-center max-w-lg mx-auto space-y-5">
            <div className="w-16 h-16 rounded-2xl border-2 border-[#B4AD78] bg-[#AC8B82] text-white flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="font-heading font-black text-xl text-[#F6F4EC] uppercase tracking-wider">
              Belum Ada Kopi Favorit
            </h2>
            <p className="text-sm text-[#EFECE1] leading-relaxed">
              Anda belum menambahkan produk kopi ke daftar favorit. Klik ikon
              hati pada produk di katalog untuk menyimpannya di halaman ini.
            </p>
            <Link href="/products" className="btn-ssg inline-flex">
              <ShoppingBag className="w-4 h-4" />
              Jelajahi Katalog Kopi
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.16em] text-[#564C3E]">
                Tersimpan{" "}
                <strong className="text-[#8E9C57]">
                  {favoriteProducts.length} produk
                </strong>{" "}
                dalam daftar favorit Anda
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteProducts.map((product) => (
                <div key={product.id} className="relative">
                  <ProductCard product={product} />
                  <button
                    onClick={() => toggleFavorite(product.id)}
                    className="mt-2.5 w-full py-2.5 px-4 rounded-xl border border-[#AC8B82] bg-[#564C3E] hover:bg-[#AC8B82] text-white text-xs font-extrabold uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus dari Favorit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
