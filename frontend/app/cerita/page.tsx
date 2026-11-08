"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { HARVEST_TIMELINE } from "@/lib/coffeeData";

export default function CeritaKopiPage() {
  const { stories, siteSettings } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");

  const categories = Array.from(
    new Set([
      "Semua",
      "Kisah Kelompok",
      "Asal Kopi",
      "Proses Panen",
      "Edukasi Seduh",
      ...stories.map((s) => s.kategori).filter(Boolean),
    ])
  );

  const filteredStories =
    selectedCategory === "Semua"
      ? stories
      : stories.filter((s) => s.kategori === selectedCategory);

  const kisahKelompok =
    stories.find((s) => s.kategori === "Kisah Kelompok") || stories[0];

  return (
    <div className="min-h-screen bg-[var(--earth-cream)] text-[var(--earth-umber)]">
      {/* 1. Relaxed Editorial Hero */}
      <section className="relative h-[420px] sm:h-[480px] flex items-end overflow-hidden bg-[var(--earth-umber)]">
        <img
          src={siteSettings.splitBanner?.leftImage || "/intro.jpg"}
          alt="Kebun Kopi Lereng Merapi Balerante"
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--earth-umber)] via-[var(--earth-umber)]/40 to-transparent" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 w-full text-center">
          <span className="text-xs font-bold uppercase tracking-[0.28em] text-[var(--earth-khaki)] block mb-3">
            CATATAN DARI LERENG MERAPI &bull; DESA BALERANTE
          </span>
          <h1 className="font-heading font-black text-3xl sm:text-5xl text-[var(--earth-cream)] tracking-wide leading-tight">
            Secangkir Cerita dari Kaki Gunung.
          </h1>
        </div>
      </section>

      {/* 2. Kisah Kelompok Tani — Flowing Magazine Narrative (No Boxes) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="flex flex-col items-center text-center mb-12">
          <img
            src={siteSettings.header?.logoUrl || "/logo-kbh.jpg"}
            alt="Logo Kelompok Petani Kopi Merapi Bumi Handayani Balerante"
            className="w-24 h-24 rounded-full object-cover shadow-md mb-6 border-2 border-[var(--earth-khaki)]"
          />
          <span className="text-xs font-extrabold uppercase tracking-[0.24em] text-[var(--earth-olive)]">
            {kisahKelompok?.kategori || "KISAH KELOMPOK"}
            {kisahKelompok?.daerah_asal
              ? ` • ${kisahKelompok.daerah_asal}`
              : ""}
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-4xl text-[var(--earth-umber)] mt-2 leading-snug max-w-2xl">
            {kisahKelompok?.judul ||
              "Tumbuh Bersama Alam di Lereng Merapi Balerante"}
          </h2>
          {(kisahKelompok?.varietas || kisahKelompok?.karakter_rasa) && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {kisahKelompok?.varietas && (
                <span className="px-3 py-1 rounded-full bg-[var(--earth-khaki)]/30 text-[var(--earth-umber)] text-[11px] font-bold uppercase tracking-wider">
                  Varietas: {kisahKelompok.varietas}
                </span>
              )}
              {kisahKelompok?.karakter_rasa && (
                <span className="px-3 py-1 rounded-full bg-[var(--earth-taupe)]/20 text-[var(--earth-umber)] text-[11px] font-bold uppercase tracking-wider">
                  Karakter Rasa: {kisahKelompok.karakter_rasa}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-5 text-base sm:text-lg text-[var(--earth-umber)]/90 leading-relaxed font-normal">
          {(
            kisahKelompok?.konten ||
            "Di Desa Balerante, Kecamatan Kemalang, Klaten — tepat di pelukan lereng Gunung Merapi — pagi selalu dimulai bersama kabut tipis dan udara dingin pegunungan. Di tanah vulkanik yang subur inilah Kelompok Petani Kopi Merapi Bumi Handayani merawat pohon-pohon kopi mereka secara turun-temurun.\n\nBagi warga Balerante, menanam kopi bukan sekadar mata pencaharian, melainkan cara menjaga hutan lereng gunung tetap rimbun dan lestari. Setiap pohon tumbuh di bawah naungan pepohonan alami, menyerap mineral vulkanik yang kelak menghadirkan cita rasa manis dan bersih di setiap seduhan."
          )
            .split(/\n+/)
            .filter((para) => para.trim() !== "")
            .map((para, idx) => (
              <p key={idx} className="whitespace-pre-line leading-relaxed">
                {para}
              </p>
            ))}
        </div>

        {/* Full-Width Natural Photo Break */}
        <figure className="my-14">
          <div className="rounded-2xl overflow-hidden h-[320px] sm:h-[440px] shadow-md">
            <img
              src={kisahKelompok?.thumbnail || "/hero.jpg"}
              alt={
                kisahKelompok?.judul ||
                "Suasana Pagi di Kebun Kopi Balerante"
              }
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="text-xs text-[var(--earth-umber)]/70 italic mt-3 text-center">
            {kisahKelompok?.daerah_asal
              ? `${kisahKelompok.judul} — ${kisahKelompok.daerah_asal}`
              : "Suasana pagi saat musim panen ceri merah di lereng Gunung Merapi, Desa Balerante."}
          </figcaption>
        </figure>

        {/* 3. Karakter Alam, Varietas & Rasa — Conversational Editorial Flow */}
        <div className="pt-6 space-y-12">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#AC8B82]">
              TANAH, POHON &amp; RASA
            </span>
            <h3 className="font-heading font-bold text-2xl sm:text-3xl text-[#564C3E] mt-2">
              Apa yang Membuat Kopi Lereng Merapi Berbeda?
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-2 border-t border-[#B4AD78]">
            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8E9C57]">
                01 / Tanah Vulkanik
              </span>
              <h4 className="font-heading font-bold text-lg text-[#564C3E]">
                Ketinggian 950 – 1.250 MDPL
              </h4>
              <p className="text-sm text-[#564C3E]/80 leading-relaxed">
                Abu vulkanik Gunung Merapi memperkaya unsur hara tanah secara
                alami. Suhu malam yang dingin memperlambat pematangan buah ceri
                kopi sehingga rasa manis alaminya lebih padat.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#AC8B82]">
                02 / Varietas Kebun
              </span>
              <h4 className="font-heading font-bold text-lg text-[#564C3E]">
                Arabika, Robusta &amp; Liberika
              </h4>
              <p className="text-sm text-[#564C3E]/80 leading-relaxed">
                Kami merawat Arabika di blok lereng atas yang sejuk, Fine
                Robusta di lereng tengah yang teduh, serta pohon-pohon Liberika
                Nangka berdaun lebar yang beraroma khas.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8E9C57]">
                03 / Karakter Seduhan
              </span>
              <h4 className="font-heading font-bold text-lg text-[#564C3E]">
                Manis Gula Aren &amp; Bersih
              </h4>
              <p className="text-sm text-[#564C3E]/80 leading-relaxed">
                Hasil akhirnya adalah cangkir kopi dengan keasaman buah yang
                lembut, manis menyerupai gula merah dan karamel, serta{" "}
                <em>aftertaste</em> cokelat yang nyaman.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Proses Panen — Flowing Vertical Storyline on Soft Warm Surface */}
      <section className="bg-[#EFECE1] py-20 sm:py-24 border-y border-[#B4AD78]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <span className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#8E9C57]">
              DARI POHON HINGGA KE CANGKIR
            </span>
            <h2 className="font-heading font-bold text-2xl sm:text-4xl text-[#564C3E] mt-2">
              Perjalanan Panjang Sebutir Kopi
            </h2>
            <p className="text-sm sm:text-base text-[#564C3E]/80 mt-2 max-w-xl">
              Tidak ada jalan pintas. Setiap panen melewati tangan-tangan
              sabar petani kami melalui enam tahapan alami.
            </p>
          </div>

          <div className="relative border-l-2 border-[#B4AD78] ml-3 sm:ml-6 pl-8 sm:pl-12 space-y-12">
            {HARVEST_TIMELINE.map((item) => (
              <div key={item.step} className="relative group">
                {/* Timeline Dot */}
                <span className="absolute -left-[41px] sm:-left-[57px] top-1 w-4 h-4 rounded-full bg-[#8E9C57] ring-4 ring-[#EFECE1]" />

                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#AC8B82]">
                  Tahap 0{item.step} &mdash; {item.subtitle}
                </span>
                <h3 className="font-heading font-bold text-xl text-[#564C3E] mt-1">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-[#564C3E]/80 leading-relaxed mt-1.5 max-w-2xl">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Catatan & Artikel Lainnya — Clean, Unboxed Journal Style */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#B4AD78]">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#AC8B82]">
              JURNAL KEBUN
            </span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#564C3E] mt-1">
              Catatan &amp; Tulisan Lainnya
            </h2>
          </div>

          {/* Minimalist Text Filter Links */}
          <div className="flex flex-wrap gap-5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-extrabold uppercase tracking-[0.16em] pb-1 transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "text-[#8E9C57] border-b-2 border-[#8E9C57]"
                    : "text-[#564C3E]/60 hover:text-[#564C3E]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#B4AD78]/60">
          {filteredStories.map((story) => (
            <article
              key={story.id}
              id={`cerita-${story.id}`}
              className="py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start group scroll-mt-28"
            >
              <div className="md:col-span-5 rounded-2xl overflow-hidden aspect-[4/3] bg-[#EFECE1] shadow-sm border border-[#B4AD78]/40">
                <img
                  src={story.thumbnail || "/hero.jpg"}
                  alt={story.judul}
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                />
              </div>

              <div className="md:col-span-7 space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--earth-olive)]">
                    {story.kategori}{" "}
                    {story.daerah_asal ? `• ${story.daerah_asal}` : ""}
                  </span>
                  {story.varietas && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--earth-khaki)]/30 text-[var(--earth-umber)] text-[10px] font-bold uppercase tracking-wider">
                      {story.varietas}
                    </span>
                  )}
                  {story.karakter_rasa && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--earth-taupe)]/20 text-[var(--earth-umber)] text-[10px] font-bold uppercase tracking-wider">
                      Rasa: {story.karakter_rasa}
                    </span>
                  )}
                </div>
                <h3 className="font-heading font-bold text-xl sm:text-2xl text-[var(--earth-umber)] leading-snug">
                  {story.judul}
                </h3>
                <div className="space-y-3 text-sm sm:text-base text-[var(--earth-umber)]/85 leading-relaxed">
                  {(story.konten || "")
                    .split(/\n+/)
                    .filter((para) => para.trim() !== "")
                    .map((para, idx) => (
                      <p key={idx} className="whitespace-pre-line">
                        {para}
                      </p>
                    ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Simple Bottom Invite */}
        <div className="mt-12 pt-12 border-t border-[#B4AD78] flex flex-col sm:flex-row items-center justify-between gap-6">
          <p className="text-sm sm:text-base text-[#564C3E]/85">
            Ingin mencicipi langsung hasil panen dari kebun Balerante?
          </p>
          <Link href="/products" className="btn-ssg shrink-0">
            Lihat Katalog Kopi
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
