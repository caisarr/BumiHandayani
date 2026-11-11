"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import ProductCard from "@/components/ProductCard";
import IntroSection from "@/components/IntroSection";
import { DEFAULT_SITE_SETTINGS, PARTNER_LOGOS } from "@/lib/coffeeData";

export default function HomePage() {
  const { products, stories, siteSettings } = useAppStore();
  const [activeSlide, setActiveSlide] = useState(0);

  const heroCfg = siteSettings.hero || DEFAULT_SITE_SETTINGS.hero;
  const slides =
    heroCfg.slides && heroCfg.slides.length > 0
      ? heroCfg.slides
      : DEFAULT_SITE_SETTINGS.hero.slides;
  const safeSlideIdx = activeSlide < slides.length ? activeSlide : 0;
  const currentHero = slides[safeSlideIdx];

  const prodCfg =
    siteSettings.productShowcase || DEFAULT_SITE_SETTINGS.productShowcase;
  const featuredProducts = products.slice(0, prodCfg.maxItems || 6);

  const splitCfg =
    siteSettings.splitBanner || DEFAULT_SITE_SETTINGS.splitBanner;

  const sections =
    siteSettings.homeSections && siteSettings.homeSections.length > 0
      ? siteSettings.homeSections
      : DEFAULT_SITE_SETTINGS.homeSections;

  const partnerLogos =
    siteSettings.partnerLogos && siteSettings.partnerLogos.length > 0
      ? siteSettings.partnerLogos
      : PARTNER_LOGOS;

  const storiesCfg =
    siteSettings.homeStoriesSection || DEFAULT_SITE_SETTINGS.homeStoriesSection;

  // Dynamic Grid Classes for Product Showcase
  const mobileColClass =
    prodCfg.mobileColumns === 2 ? "grid-cols-2 gap-3 sm:gap-6" : "grid-cols-1 gap-6";
  const desktopColClass =
    prodCfg.desktopColumns === 2
      ? "lg:grid-cols-2"
      : prodCfg.desktopColumns === 4
      ? "lg:grid-cols-4"
      : "lg:grid-cols-3";

  const renderHeroSection = () => {
    const layoutStyle = heroCfg.layoutStyle || "slideshow";

    if (layoutStyle === "split") {
      return (
        <section
          key="hero"
          className="bg-[var(--earth-umber)] border-b-2 border-[var(--earth-khaki)]"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[500px] sm:min-h-[580px]">
            <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-12 sm:py-16 space-y-5 text-left">
              {/* Logo Kolaborasi Mitra Beriringan di Atas Gambar Hero (Transparan) */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 flex-wrap pb-1">
                {partnerLogos.map((p) => (
                  <img
                    key={p.id}
                    src={p.src}
                    alt={p.name}
                    title={`${p.name} — ${p.role}`}
                    className="h-7 sm:h-9 w-auto max-w-[90px] sm:max-w-[120px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] hover:scale-105 transition-transform"
                  />
                ))}
              </div>

              <p className="text-xs font-extrabold uppercase tracking-[0.26em] text-[var(--earth-khaki)]">
                {currentHero.subtitle}
              </p>
              <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl text-[var(--earth-cream)] uppercase tracking-[0.06em] leading-tight">
                {currentHero.title}
              </h1>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link href={currentHero.ctaHref || "/products"} className="btn-ssg">
                  {currentHero.ctaLabel || "Belanja Kopi"}
                </Link>
                {slides.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id || idx}
                        onClick={() => setActiveSlide(idx)}
                        className={`px-3 py-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                          idx === safeSlideIdx
                            ? "bg-[var(--earth-olive)] text-white border-white"
                            : "bg-black/20 text-[var(--earth-cream)]/75 border-[var(--earth-khaki)]/40 hover:text-white"
                        }`}
                      >
                        {s.id}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-full overflow-hidden border-t lg:border-t-0 lg:border-l border-[var(--earth-khaki)]/40">
              <img
                src={currentHero.image}
                alt={currentHero.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      );
    }

    if (layoutStyle === "single_center") {
      const firstSlide = slides[0];
      return (
        <section
          key="hero"
          className="relative bg-[var(--earth-umber)] border-b-2 border-[var(--earth-khaki)]"
        >
          <div className="relative h-[480px] sm:h-[580px] flex items-center justify-center text-center overflow-hidden">
            <img
              src={firstSlide.image}
              alt={firstSlide.title}
              className="absolute inset-0 w-full h-full object-cover opacity-60 scale-105"
            />
            <div className="absolute inset-0 bg-[var(--earth-umber)]/60" />

            <div className="relative z-10 max-w-4xl mx-auto px-4 space-y-5">
              {/* Logo Kolaborasi Mitra Beriringan di Atas Gambar Hero (Transparan) */}
              <div className="flex items-center justify-center gap-2.5 sm:gap-4 md:gap-5 flex-wrap pb-1">
                {partnerLogos.map((p) => (
                  <img
                    key={p.id}
                    src={p.src}
                    alt={p.name}
                    title={`${p.name} — ${p.role}`}
                    className="h-7 sm:h-9 md:h-10 w-auto max-w-[90px] sm:max-w-[120px] md:max-w-[135px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] hover:scale-105 transition-transform"
                  />
                ))}
              </div>

              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.28em] text-[var(--earth-khaki)]">
                {firstSlide.subtitle}
              </p>
              <h1 className="font-heading font-black text-3xl sm:text-6xl lg:text-7xl text-[var(--earth-cream)] uppercase tracking-[0.08em] leading-none">
                {firstSlide.title}
              </h1>
              <div className="pt-3">
                <Link
                  href={firstSlide.ctaHref || "/products"}
                  className="btn-ssg"
                >
                  {firstSlide.ctaLabel || "Belanja Kopi"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // Default: "slideshow" (3-Tab Switcher)
    return (
      <section
        key="hero"
        className="relative bg-[var(--earth-umber)] border-b-2 border-[var(--earth-khaki)]"
      >
        <div className="relative h-[500px] sm:h-[620px] flex items-center justify-center text-center overflow-hidden">
          <img
            src={currentHero.image}
            alt={currentHero.title}
            className="absolute inset-0 w-full h-full object-cover opacity-60 scale-105 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-[var(--earth-umber)]/60" />

          <div className="relative z-10 max-w-4xl mx-auto px-4 space-y-5 sm:space-y-6">
            {/* Logo Kolaborasi Mitra Beriringan di Atas Gambar Hero (Transparan) */}
            <div className="flex items-center justify-center gap-2.5 sm:gap-4 md:gap-5 flex-wrap pb-1">
              {partnerLogos.map((p) => (
                <img
                  key={p.id}
                  src={p.src}
                  alt={p.name}
                  title={`${p.name} — ${p.role}`}
                  className="h-7 sm:h-9 md:h-10 w-auto max-w-[90px] sm:max-w-[120px] md:max-w-[135px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] hover:scale-105 transition-transform"
                />
              ))}
            </div>

            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.28em] text-[var(--earth-khaki)]">
              {currentHero.subtitle}
            </p>
            <h1 className="font-heading font-black text-3xl sm:text-6xl lg:text-7xl text-[var(--earth-cream)] uppercase tracking-[0.08em] leading-none">
              {currentHero.title}
            </h1>
            <div className="pt-4">
              <Link
                href={currentHero.ctaHref || "/products"}
                className="btn-ssg"
              >
                {currentHero.ctaLabel || "Belanja Kopi"}
              </Link>
            </div>
          </div>
        </div>

        {/* Simple Tab Switcher Bar at Bottom of Hero */}
        <div className="bg-black/25 border-t border-[var(--earth-khaki)]/40">
          <div
            className="max-w-7xl mx-auto grid divide-x divide-[var(--earth-khaki)]/25"
            style={{
              gridTemplateColumns: `repeat(${Math.max(slides.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {slides.map((slide, idx) => {
              const active = idx === safeSlideIdx;
              return (
                <button
                  key={slide.id || idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`py-3.5 sm:py-4 px-2 sm:px-6 text-center font-heading font-extrabold text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] transition-colors cursor-pointer truncate ${
                    active
                      ? "bg-[var(--earth-olive)] text-white"
                      : "text-[var(--earth-cream)]/80 hover:bg-[var(--earth-umber)] hover:text-[var(--earth-khaki)]"
                  }`}
                >
                  <span className="mr-1.5 opacity-75">{slide.id}</span>
                  {slide.tab}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  };

  const renderIntroSection = () => <IntroSection key="intro" />;

  const renderProductsSection = () => (
    <section
      key="products"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="text-center mb-12 sm:mb-14">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[var(--earth-olive)] block mb-2">
          {prodCfg.badge || "ROASTED BEANS"}
        </span>
        <h2 className="font-heading font-black text-2xl sm:text-4xl text-[var(--earth-umber)] uppercase tracking-[0.08em]">
          {prodCfg.title || "Explore Our Coffee"}
        </h2>
        <div className="w-16 h-[3px] bg-[var(--earth-khaki)] mx-auto mt-4" />
      </div>

      <div
        className={`${
          prodCfg.desktopColumns === 2 || featuredProducts.length <= 2
            ? "max-w-4xl"
            : "max-w-7xl"
        } mx-auto grid ${mobileColClass} sm:grid-cols-2 ${desktopColClass} gap-6 sm:gap-8`}
      >
        {featuredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="text-center mt-10 sm:mt-12">
        <Link href="/products" className="btn-ssg">
          {storiesCfg.allProductsButtonText || "Lihat Semua Kopi"}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );

  const renderSplitBannerSection = () => (
    <section
      key="split_banner"
      className="grid grid-cols-1 md:grid-cols-2 border-y-2 border-[var(--earth-khaki)]"
    >
      <div className="relative h-80 sm:h-96 overflow-hidden group border-b md:border-b-0 md:border-r border-[var(--earth-khaki)]">
        <img
          src={splitCfg.leftImage}
          alt={splitCfg.leftTitle}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-[var(--earth-umber)]/70 flex flex-col items-center justify-center p-8 text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[var(--earth-khaki)] mb-2">
            {splitCfg.leftBadge}
          </span>
          <h3 className="font-heading font-black text-2xl sm:text-3xl text-[var(--earth-cream)] uppercase tracking-[0.1em] mb-6">
            {splitCfg.leftTitle}
          </h3>
          <Link href={splitCfg.leftCtaHref || "/cerita"} className="btn-ssg">
            {splitCfg.leftCtaText || "Baca Cerita Kopi"}
          </Link>
        </div>
      </div>

      <div className="relative h-80 sm:h-96 overflow-hidden group">
        <img
          src={splitCfg.rightImage}
          alt={splitCfg.rightTitle}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-[var(--earth-umber)]/70 flex flex-col items-center justify-center p-8 text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[var(--earth-khaki)] mb-2">
            {splitCfg.rightBadge}
          </span>
          <h3 className="font-heading font-black text-2xl sm:text-3xl text-[var(--earth-cream)] uppercase tracking-[0.1em] mb-6">
            {splitCfg.rightTitle}
          </h3>
          <Link
            href={splitCfg.rightCtaHref || "/peta"}
            className="btn-ssg-outline"
          >
            {splitCfg.rightCtaText || "Buka Peta Kebun"}
          </Link>
        </div>
      </div>
    </section>
  );

  const renderStoriesSection = () => (
    <section
      key="stories"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="text-center mb-12 sm:mb-14">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[var(--earth-taupe)] block mb-2">
          {storiesCfg.badge || "JOURNAL & STORIES"}
        </span>
        <h2 className="font-heading font-black text-2xl sm:text-4xl text-[var(--earth-umber)] uppercase tracking-[0.08em]">
          {storiesCfg.title || "Cerita Kopi"}
        </h2>
        <div className="w-16 h-[3px] bg-[var(--earth-olive)] mx-auto mt-4" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {stories.slice(0, 3).map((story) => (
          <Link
            href={`/cerita#cerita-${story.id}`}
            key={story.id}
            className="group bg-[var(--earth-umber)] rounded-2xl border border-[var(--earth-khaki)] hover:border-[var(--earth-olive)] transition-all duration-300 overflow-hidden flex flex-col shadow-md"
          >
            <div className="relative aspect-video overflow-hidden bg-black/25">
              <img
                src={story.thumbnail || "/hero.jpg"}
                alt={story.judul}
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
              />
            </div>
            <div className="border-y border-[var(--earth-khaki)]/30 bg-[var(--earth-taupe)] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white text-center">
              {story.kategori}
              {story.daerah_asal ? ` • ${story.daerah_asal}` : ""}
            </div>
            <div className="p-6 text-center flex-1 flex flex-col justify-between gap-3">
              <h3 className="font-heading font-extrabold text-sm sm:text-base text-[var(--earth-cream)] uppercase tracking-wider group-hover:text-[var(--earth-khaki)] transition-colors line-clamp-2">
                {story.judul}
              </h3>
              {story.konten && (
                <p className="text-xs text-[var(--earth-cream)]/80 line-clamp-2 leading-relaxed">
                  {story.konten}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <div className="bg-[var(--earth-cream)] text-[var(--earth-umber)]">
      {sections
        .filter((s) => s.enabled)
        .map((section) => {
          switch (section.id) {
            case "hero":
              return renderHeroSection();
            case "intro":
              return renderIntroSection();
            case "products":
              return renderProductsSection();
            case "split_banner":
              return renderSplitBannerSection();
            case "stories":
              return renderStoriesSection();
            default:
              return null;
          }
        })}
    </div>
  );
}
