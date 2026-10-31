"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import ProductCard from "@/components/ProductCard";
import IntroSection from "@/components/IntroSection";

const HERO_SLIDES = [
  {
    id: "01",
    tab: "OUR WHY",
    subtitle: "KELOMPOK PETANI KOPI BUMI HANDAYANI",
    title: "DARI KAMI,      UNTUK INDONESIA.",
    image: "/hero.jpg",
    cta: { label: "Belanja Kopi", href: "/products" },
  },
  {
    id: "02",
    tab: "SINGLE ORIGIN",
    subtitle: "100% PETIK CERI MERAH • LERENG MERAPI & HANDAYANI",
    title: "FRESH ROASTED DAILY.",
    image: "/intro.jpg",
    cta: { label: "Lihat Katalog", href: "/products" },
  },
  {
    id: "03",
    tab: "OUR STORY",
    subtitle: "DESA BALERANTE & LERENG GUNUNG MERAPI",
    title: "KISAH KELOMPOK TANI.",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1600&q=80",
    cta: { label: "Baca Cerita Kopi", href: "/cerita" },
  },
];

export default function HomePage() {
  const { products, stories } = useAppStore();
  const [activeSlide, setActiveSlide] = useState(0);

  const featuredProducts = products.slice(0, 6);
  const currentHero = HERO_SLIDES[activeSlide];

  return (
    <div className="bg-[#F6F4EC] text-[#564C3E]">
      {/* 1. MINIMALIST FULL-BLEED HERO SLIDESHOW (Authentic SSG Coffee Style) */}
      <section className="relative bg-[#564C3E] border-b-2 border-[#B4AD78]">
        <div className="relative h-[540px] sm:h-[640px] flex items-center justify-center text-center overflow-hidden">
          <img
            src={currentHero.image}
            alt={currentHero.title}
            className="absolute inset-0 w-full h-full object-cover opacity-60 scale-105 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-[#564C3E]/60" />

          <div className="relative z-10 max-w-4xl mx-auto px-4 space-y-6">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.28em] text-[#B4AD78]">
              {currentHero.subtitle}
            </p>
            <h1 className="font-heading font-black text-4xl sm:text-6xl lg:text-7xl text-[#F6F4EC] uppercase tracking-[0.08em] leading-none">
              {currentHero.title}
            </h1>
            <div className="pt-4">
              <Link href={currentHero.cta.href} className="btn-ssg">
                {currentHero.cta.label}
              </Link>
            </div>
          </div>
        </div>

        {/* Simple 3-Tab Switcher Bar at Bottom of Hero */}
        <div className="bg-[#463E32] border-t border-[#B4AD78]/40">
          <div className="max-w-7xl mx-auto grid grid-cols-3 divide-x divide-[#B4AD78]/25">
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={slide.id}
                  onClick={() => setActiveSlide(idx)}
                  className={`py-4 px-3 sm:px-6 text-center font-heading font-extrabold text-[11px] sm:text-xs uppercase tracking-[0.2em] transition-colors cursor-pointer ${active
                    ? "bg-[#8E9C57] text-white"
                    : "text-[#EFECE1]/80 hover:bg-[#564C3E] hover:text-[#B4AD78]"
                    }`}
                >
                  <span className="mr-2 opacity-75">{slide.id}</span>
                  {slide.tab}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. SIMPLE MANIFESTO & 3-COLUMN IMAGE BAR (SSG Coffee Style) */}
      <IntroSection />

      {/* 3. CLEAN PRODUCT SHOWCASE (Makmur Jaya "Explore Our Coffee" Style) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="text-center mb-14">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#8E9C57] block mb-2">
            ROASTED BEANS
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-[#564C3E] uppercase tracking-[0.08em]">
            Explore Our Coffee
          </h2>
          <div className="w-16 h-[3px] bg-[#B4AD78] mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/products" className="btn-ssg">
            Lihat Semua Kopi
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 4. SIMPLE 2-COLUMN VISUAL BANNER FOR CERITA & PETA (SSG Split Image Bar) */}
      <section className="grid grid-cols-1 md:grid-cols-2 border-y-2 border-[#B4AD78]">
        <div className="relative h-80 sm:h-96 overflow-hidden group border-b md:border-b-0 md:border-r border-[#B4AD78]">
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80"
            alt="Cerita Kopi Balerante"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-[#564C3E]/70 flex flex-col items-center justify-center p-8 text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#B4AD78] mb-2">
              DARI LERENG MERAPI
            </span>
            <h3 className="font-heading font-black text-2xl sm:text-3xl text-[#F6F4EC] uppercase tracking-[0.1em] mb-6">
              Cerita &amp; Proses Panen
            </h3>
            <Link href="/cerita" className="btn-ssg">
              Baca Cerita Kopi
            </Link>
          </div>
        </div>

        <div className="relative h-96 overflow-hidden group">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
            alt="Peta Sebaran Kebun"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-[#564C3E]/70 flex flex-col items-center justify-center p-8 text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#B4AD78] mb-2">
              MERAPI &amp; GUNUNGKIDUL
            </span>
            <h3 className="font-heading font-black text-2xl sm:text-3xl text-[#F6F4EC] uppercase tracking-[0.1em] mb-6">
              Peta Sebaran Kebun
            </h3>
            <Link href="/peta" className="btn-ssg-outline">
              Buka Peta Kebun
            </Link>
          </div>
        </div>
      </section>

      {/* 5. MINIMALIST ARTICLES / JOURNAL GRID (Makmur Jaya B&W-to-Color Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="text-center mb-14">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#AC8B82] block mb-2">
            JOURNAL &amp; STORIES
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-4xl text-[#564C3E] uppercase tracking-[0.08em]">
            Cerita Kopi
          </h2>
          <div className="w-16 h-[3px] bg-[#8E9C57] mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {stories.slice(0, 3).map((story) => (
            <Link
              href="/cerita"
              key={story.id}
              className="group bg-[#564C3E] rounded-2xl border border-[#B4AD78] hover:border-[#8E9C57] transition-all duration-300 overflow-hidden block shadow-md"
            >
              <div className="relative aspect-video overflow-hidden bg-[#463E32]">
                <img
                  src={story.thumbnail}
                  alt={story.judul}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                />
              </div>
              <div className="border-y border-[#B4AD78]/30 bg-[#AC8B82] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white text-center">
                {story.kategori}
              </div>
              <div className="p-6 text-center">
                <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#F6F4EC] uppercase tracking-wider group-hover:text-[#B4AD78] transition-colors line-clamp-2">
                  {story.judul}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
