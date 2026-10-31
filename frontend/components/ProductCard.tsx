"use client";

import Link from "next/link";
import { Heart, Star, MapPin, ArrowUpRight } from "lucide-react";
import { Product, formatRupiah } from "@/lib/coffeeData";
import { useAppStore } from "@/lib/useAppStore";

export default function ProductCard({ product }: { product: Product }) {
  const { isFavorite, toggleFavorite } = useAppStore();
  const fav = isFavorite(product.id);
  const coverImage =
    product.foto?.[0] ||
    "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80";

  return (
    <div className="coffee-card overflow-hidden flex flex-col justify-between group">
      {/* TIER 1: Makmur Jaya Light Parchment Square Stage (#F6F4EC) */}
      <div>
        <div className="relative aspect-square w-full overflow-hidden bg-[#F6F4EC]">
          <Link href={`/products/${product.id}`} className="block w-full h-full">
            <img
              src={coverImage}
              alt={product.nama}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </Link>

          {/* Top Left Badges: #8E9C57 Olive Moss & #AC8B82 Dusty Taupe */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
            <span className="px-2.5 py-1 rounded-lg bg-[#8E9C57] text-white text-[10px] font-extrabold uppercase tracking-[0.15em] shadow-sm">
              {product.kategori}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#AC8B82] text-white text-[10px] font-extrabold uppercase tracking-[0.12em] shadow-sm">
              {product.roast_level} Roast
            </span>
          </div>

          {/* Top Right Favorite Toggle */}
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(product.id);
            }}
            aria-label="Tambahkan ke Favorit"
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer border shadow-md ${
              fav
                ? "bg-[#AC8B82] text-white border-white"
                : "bg-[#564C3E]/90 text-[#F6F4EC] border-[#B4AD78] hover:bg-[#8E9C57] hover:border-[#8E9C57]"
            }`}
          >
            <Heart className={`w-4 h-4 ${fav ? "fill-white" : ""}`} />
          </button>
        </div>

        {/* TIER 2: Makmur Jaya Strip in Warm Khaki (#B4AD78) */}
        <div className="bg-[#B4AD78] text-[#564C3E] px-4 py-2.5 border-y border-[#564C3E]/20 flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] truncate">
            {product.processing} Process &bull; {product.berat}G
          </span>
          <span className="flex items-center gap-1 text-[11px] font-black text-[#564C3E] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#564C3E] text-[#564C3E]" />
            {product.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* TIER 3: Deep Earth Umber Details Box (#564C3E) */}
      <div className="bg-[#564C3E] p-5 text-center flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B4AD78] mb-1.5 flex items-center justify-center gap-1 truncate">
            <MapPin className="w-3 h-3 text-[#8E9C57] shrink-0" />
            <span className="truncate">{product.origin}</span>
          </p>

          <Link href={`/products/${product.id}`}>
            <h3 className="font-heading font-extrabold text-sm sm:text-[15px] text-[#F6F4EC] uppercase tracking-[0.08em] line-clamp-2 group-hover:text-[#B4AD78] transition-colors leading-snug">
              {product.nama}
            </h3>
          </Link>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#B4AD78]/30 flex items-center justify-between gap-2">
          <div className="text-left">
            <span className="text-[10px] uppercase tracking-widest text-[#AC8B82] font-bold block">
              HARGA ROASTBEAN
            </span>
            <span className="font-heading font-extrabold text-base sm:text-lg text-[#B4AD78]">
              {formatRupiah(product.harga)}
            </span>
          </div>

          <Link
            href={`/products/${product.id}`}
            className="px-3.5 py-2 rounded-xl border-2 border-[#8E9C57] bg-[#8E9C57] text-white group-hover:bg-[#B4AD78] group-hover:border-[#B4AD78] group-hover:text-[#564C3E] text-[11px] font-extrabold uppercase tracking-[0.14em] flex items-center gap-1 transition-colors"
          >
            Detail
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
