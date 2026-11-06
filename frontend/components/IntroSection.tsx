"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

const BADGE_COLORS = [
  "bg-[var(--earth-olive)] border-[var(--earth-cream)]",
  "bg-[var(--earth-taupe)] border-[var(--earth-cream)]",
  "bg-[var(--earth-umber)] border-[var(--earth-khaki)]",
];

export default function IntroSection() {
  const { siteSettings } = useAppStore();
  const intro = siteSettings.intro;

  return (
    <section className="bg-[var(--earth-cream)] text-[var(--earth-umber)]">
      {/* Simple Centered Statement (Authentic SSG Coffee Style) */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[var(--earth-olive)] block mb-3">
          {intro?.badge ||
            "KELOMPOK PETANI KOPI MERAPI BUMI HANDAYANI • BALERANTE"}
        </span>
        <h2 className="font-heading font-black text-2xl sm:text-4xl text-[var(--earth-umber)] uppercase tracking-[0.06em] leading-tight">
          {intro?.title || "Kami Berfokus pada Kedua Ujung Spektrum Kopi."}
        </h2>
        <div className="w-16 h-[3px] bg-[var(--earth-taupe)] mx-auto my-6" />
        <p className="text-sm sm:text-base text-[var(--earth-umber)]/85 leading-relaxed">
          {intro?.description ||
            "Dari kebun vulkanik lereng Gunung Merapi & perbukitan Bumi Handayani hingga meja seduh Anda — dipetik merah 100% dan disangrai dengan presisi."}
        </p>
      </div>

      {/* SSG 3-Column Full-Bleed Visual Image Bar (Clickable Shortcuts) */}
      {intro?.showCards !== false && (
        <div className="grid grid-cols-1 md:grid-cols-3 border-y-2 border-[var(--earth-khaki)]">
          {(intro?.cards || []).map((bar, idx) => (
            <Link
              key={idx}
              href={bar.href || "/products"}
              className="relative h-72 sm:h-96 overflow-hidden group border-b md:border-b-0 md:border-r border-[var(--earth-khaki)] last:border-r-0 block"
            >
              <img
                src={bar.image}
                alt={bar.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-[var(--earth-umber)]/65 group-hover:bg-[var(--earth-umber)]/45 transition-colors duration-300 flex flex-col items-center justify-center p-6 text-center">
                <div
                  className={`w-11 h-11 rounded-full border-2 ${
                    BADGE_COLORS[idx % BADGE_COLORS.length]
                  } text-white flex items-center justify-center mb-4 shadow-md`}
                >
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <h3 className="font-heading font-black text-lg sm:text-xl text-[var(--earth-cream)] uppercase tracking-[0.16em]">
                  {bar.title}
                </h3>
                <span className="text-xs text-[var(--earth-khaki)] uppercase tracking-[0.18em] font-bold mt-2 group-hover:text-white transition-colors">
                  {bar.subtitle} &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
