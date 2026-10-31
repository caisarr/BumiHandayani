"use client";

import { useState, useMemo } from "react";
import { Search, Sparkles, X, Coffee, ArrowUpDown } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import ProductCard from "@/components/ProductCard";

export default function ProductsCatalogPage() {
  const { products } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKategori, setSelectedKategori] = useState<string>("Semua");
  const [sortBy, setSortBy] = useState<string>("populer");

  const categories = ["Semua", "Arabika", "Robusta", "Liberika"];

  const filteredProducts = useMemo(() => {
    const result = products.filter((p) => {
      const matchName =
        p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.deskripsi.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.origin.toLowerCase().includes(searchQuery.toLowerCase());

      const matchKat =
        selectedKategori === "Semua" || p.kategori === selectedKategori;

      return matchName && matchKat;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "termurah") return a.harga - b.harga;
      if (sortBy === "termahal") return b.harga - a.harga;
      return (b.terjual || 0) - (a.terjual || 0);
    });
  }, [products, searchQuery, selectedKategori, sortBy]);

  return (
    <div className="min-h-screen bg-[#F6F4EC] text-[#564C3E] pb-24">
      {/* 1. Header Ringkas & Elegan (Mobile-First) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 pb-8 text-center">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#8E9C57] text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[#F6F4EC]" />
          KOPI MERAPI BUMI HANDAYANI &bull; BALERANTE
        </span>
        <h1 className="font-heading font-black text-2xl sm:text-4xl lg:text-5xl text-[#564C3E] uppercase tracking-wide leading-tight">
          Katalog Produk Kopi
        </h1>
        <div className="w-16 h-[3px] bg-[#B4AD78] mx-auto my-4" />
        <p className="text-xs sm:text-sm text-[#564C3E]/85 max-w-xl mx-auto leading-relaxed">
          Biji kopi sangrai (roastbean) dan bubuk segar hasil petik merah petani
          lereng Gunung Merapi Desa Balerante.
        </p>
      </section>

      {/* 2. Filter & Pencarian Simpel & Nyaman di Handphone */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 space-y-4">
        {/* Input Pencarian */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#564C3E]/60 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama kopi atau rasa..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#EFECE1] border border-[#B4AD78] text-sm text-[#564C3E] placeholder:text-[#564C3E]/60 focus:outline-none focus:border-[#8E9C57] shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#564C3E]/70 hover:text-[#564C3E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Bar Filter Kategori & Urutan (Scrollable Horizontal on Phone) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Tombol Kategori (Pills) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
            {categories.map((kat) => (
              <button
                key={kat}
                onClick={() => setSelectedKategori(kat)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                  selectedKategori === kat
                    ? "bg-[#8E9C57] text-white shadow-sm"
                    : "bg-[#EFECE1] text-[#564C3E] border border-[#B4AD78]/60 hover:bg-[#B4AD78] hover:text-[#564C3E]"
                }`}
              >
                {kat}
              </button>
            ))}
          </div>

          {/* Pengurutan Harga / Populer */}
          <div className="flex items-center justify-between sm:justify-end gap-2 text-xs">
            <span className="text-[#564C3E]/70 font-semibold flex items-center gap-1 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#8E9C57]" />
              Urutkan:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#EFECE1] border border-[#B4AD78]/60 text-xs font-bold text-[#564C3E] focus:outline-none cursor-pointer"
            >
              <option value="populer">Paling Populer</option>
              <option value="termurah">Harga Termurah</option>
              <option value="termahal">Harga Tertinggi</option>
            </select>
          </div>
        </div>
      </section>

      {/* 3. Grid Produk (Mobile-First 1 Kolom di HP Kecil, 2 di Tablet, 3 di Desktop) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-4 text-xs font-bold uppercase tracking-wider text-[#564C3E]/75">
          Menampilkan{" "}
          <strong className="text-[#8E9C57] font-black">
            {filteredProducts.length}
          </strong>{" "}
          produk kopi
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-[#EFECE1] border border-[#B4AD78] space-y-4 max-w-md mx-auto my-10">
            <div className="w-12 h-12 rounded-2xl bg-[#8E9C57] text-white flex items-center justify-center mx-auto shadow-sm">
              <Coffee className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-black text-lg text-[#564C3E] uppercase tracking-wider">
              Kopi Tidak Ditemukan
            </h3>
            <p className="text-xs text-[#564C3E]/80">
              Tidak ada produk yang sesuai dengan pencarian Anda. Silakan coba
              kata kunci lain atau pilih &ldquo;Semua&rdquo;.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedKategori("Semua");
              }}
              className="btn-ssg text-xs py-2 px-4"
            >
              Tampilkan Semua Kopi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
