"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Star,
  MapPin,
  Package,
  Flame,
  Sprout,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { formatRupiah } from "@/lib/coffeeData";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    products,
    isFavorite,
    toggleFavorite,
    recordVisit,
    openWhatsApp,
  } = useAppStore();

  const product = products.find((p) => p.id === id) || products[0];
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    if (product?.id) {
      recordVisit(product.id);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-lg font-bold text-[var(--earth-umber)]">
          Produk tidak ditemukan.
        </p>
        <Link href="/products" className="btn-ssg mt-4 inline-flex">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const gallery =
    product.foto && product.foto.filter(Boolean).length > 0
      ? product.foto.filter(Boolean)
      : [
          "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80",
        ];

  const safeImageIdx = selectedImageIdx < gallery.length ? selectedImageIdx : 0;
  const fav = isFavorite(product.id);
  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const handleBuyWhatsApp = () => {
    openWhatsApp(
      `Halo Kelompok Petani Kopi Merapi Bumi Handayani, saya tertarik membeli:\n- Produk: ${product.nama} (${product.berat}g)\n- Harga: ${formatRupiah(product.harga)}\nMohon info ketersediaan stoknya.`
    );
  };

  return (
    <div className="min-h-screen bg-[var(--earth-cream)] text-[var(--earth-umber)] py-10 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--earth-umber)] hover:text-[var(--earth-olive)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[var(--earth-olive)]" />
            Kembali ke Katalog Produk
          </Link>
        </div>

        {/* Main Detail Card */}
        <div className="coffee-panel border-2 border-[var(--earth-khaki)] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Galeri Foto Produk */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-[var(--earth-cream)] border-2 border-[var(--earth-khaki)]">
                <img
                  src={gallery[safeImageIdx] || gallery[0]}
                  alt={product.nama}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-lg bg-[var(--earth-olive)] text-white text-xs font-extrabold uppercase tracking-[0.16em] shadow-md">
                  {product.kategori} &bull;{" "}
                  {product.roast_level === "Mentah"
                    ? "Grade 1 Mentah"
                    : `${product.roast_level} Roast`}
                </span>
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`relative h-20 sm:h-24 rounded-xl overflow-hidden bg-[var(--earth-cream)] border-2 transition-all cursor-pointer ${
                        safeImageIdx === idx
                          ? "border-[var(--earth-olive)] scale-[1.03]"
                          : "border-[var(--earth-khaki)] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.nama} foto ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Informasi Lengkap Produk */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#B4AD78] text-[#564C3E] text-xs font-extrabold uppercase tracking-wider">
                    <Star className="w-3.5 h-3.5 fill-[#564C3E] text-[#564C3E]" />
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#8E9C57] text-white text-xs font-extrabold uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Stok Tersedia: {product.stok} Pack
                  </span>
                </div>

                <h1 className="font-heading font-black text-2xl sm:text-4xl text-[#F6F4EC] uppercase tracking-[0.04em] leading-tight">
                  {product.nama}
                </h1>

                <div className="p-4 rounded-xl bg-[#EFECE1] text-[#564C3E] border-l-4 border-[#8E9C57] flex items-baseline gap-3">
                  <span className="font-heading font-black text-3xl text-[#564C3E]">
                    {formatRupiah(product.harga)}
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#8E9C57]">
                    / Kemasan {product.berat} gram
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#EFECE1] leading-relaxed">
                  {product.deskripsi}
                </p>

                {/* Grid Spesifikasi Teknis Kopi */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    href="/peta"
                    className="p-4 rounded-xl bg-[#463E32] hover:bg-[#3B342A] border border-[#B4AD78]/50 transition-colors block group"
                  >
                    <span className="text-[10px] text-[#B4AD78] uppercase font-extrabold tracking-[0.16em] flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#8E9C57]" /> Origin / Asal Kebun
                      </span>
                      <span className="text-[10px] text-[#8E9C57] font-bold group-hover:translate-x-0.5 transition-transform">
                        Peta &rarr;
                      </span>
                    </span>
                    <p className="font-heading font-bold text-xs sm:text-sm text-[#F6F4EC] group-hover:text-[#B4AD78] uppercase tracking-wider mt-1.5 transition-colors">
                      {product.origin}
                    </p>
                  </Link>

                  <div className="p-4 rounded-xl bg-[#463E32] border border-[#B4AD78]/50">
                    <span className="text-[10px] text-[#B4AD78] uppercase font-extrabold tracking-[0.16em] flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-[#AC8B82]" /> Roast
                      Level
                    </span>
                    <p className="font-heading font-bold text-xs sm:text-sm text-[#F6F4EC] uppercase tracking-wider mt-1.5">
                      {product.roast_level} Roast
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#463E32] border border-[#B4AD78]/50">
                    <span className="text-[10px] text-[#B4AD78] uppercase font-extrabold tracking-[0.16em] flex items-center gap-1.5">
                      <Sprout className="w-3.5 h-3.5 text-[#8E9C57]" /> Metode
                      Proses
                    </span>
                    <p className="font-heading font-bold text-xs sm:text-sm text-[#F6F4EC] uppercase tracking-wider mt-1.5">
                      {product.processing} Process
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#463E32] border border-[#B4AD78]/50">
                    <span className="text-[10px] text-[#B4AD78] uppercase font-extrabold tracking-[0.16em] flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-[#AC8B82]" /> Berat
                      Bersih
                    </span>
                    <p className="font-heading font-bold text-xs sm:text-sm text-[#F6F4EC] uppercase tracking-wider mt-1.5">
                      {product.berat} Gram (One-Way Valve)
                    </p>
                  </div>
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="pt-4 border-t border-[#B4AD78]/40 flex flex-col sm:flex-row gap-3.5">
                <button
                  onClick={handleBuyWhatsApp}
                  className="flex-1 py-4 px-6 rounded-xl border-2 border-[#8E9C57] bg-[#8E9C57] hover:bg-[#B4AD78] text-white hover:text-[#564C3E] font-heading font-extrabold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-md"
                >
                  <MessageCircle className="w-5 h-5" />
                  Beli via WhatsApp Sekarang
                </button>

                <button
                  onClick={() => toggleFavorite(product.id)}
                  className={`py-4 px-6 rounded-xl font-heading font-extrabold text-xs uppercase tracking-[0.15em] border-2 flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    fav
                      ? "bg-[#AC8B82] text-white border-[#AC8B82]"
                      : "bg-transparent text-[#B4AD78] border-[#B4AD78] hover:bg-[#AC8B82] hover:border-[#AC8B82] hover:text-white"
                  }`}
                >
                  <Heart className={`w-5 h-5 ${fav ? "fill-white" : ""}`} />
                  {fav ? "Tersimpan di Favorit" : "Tambah ke Favorit"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Rekomendasi Produk Lainnya */}
        <div className="mt-16">
          <h2 className="font-heading font-black text-2xl text-[#564C3E] uppercase tracking-wider mb-6">
            Koleksi Kopi Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
