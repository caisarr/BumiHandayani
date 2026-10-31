"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  Mountain,
  ExternalLink,
  X,
  Sprout,
  Image as ImageIcon,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { LocationItem } from "@/lib/coffeeData";

// Dynamically import Leaflet Map to avoid SSR issues
const BaleranteLeafletMap = dynamic(
  () => import("@/components/BaleranteLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] sm:h-[580px] bg-[#EFECE1] rounded-3xl flex flex-col items-center justify-center gap-3 text-[#564C3E] border border-[#B4AD78]">
        <div className="w-9 h-9 border-3 border-[#8E9C57] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-[#8E9C57]">
          Menyiapkan Peta Balerante...
        </p>
      </div>
    ),
  }
);

export default function PetaSebaranPage() {
  const { locations, openWhatsApp } = useAppStore();

  // Khusus titik kebun di Desa Balerante, Kemalang, Klaten
  const baleranteLocations = locations.filter(
    (l) =>
      l.desa.toLowerCase().includes("balerante") ||
      l.kecamatan.toLowerCase().includes("kemalang") ||
      l.kabupaten.toLowerCase().includes("klaten")
  );
  const activeLocations =
    baleranteLocations.length > 0 ? baleranteLocations : locations;

  const [activeLoc, setActiveLoc] = useState<LocationItem | null>(
    activeLocations[0] || null
  );
  const [detailModalLoc, setDetailModalLoc] = useState<LocationItem | null>(
    null
  );
  const [showOriginalMapModal, setShowOriginalMapModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F4EC] text-[#564C3E] pb-24">
      {/* 1. Relaxed Header Statement (Gaya Minimalis Seperti Halaman Cerita Kopi) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-10 text-center">
        <span className="text-xs font-extrabold uppercase tracking-[0.26em] text-[#8E9C57] block mb-3">
          DESA BALERANTE &bull; KECAMATAN KEMALANG &bull; KABUPATEN KLATEN
        </span>
        <h1 className="font-heading font-black text-3xl sm:text-5xl text-[#564C3E] uppercase tracking-[0.04em] leading-tight">
          Peta Kebun &amp; Kesesuaian Lahan
        </h1>
        <div className="w-16 h-[3px] bg-[#B4AD78] mx-auto my-5" />
        <p className="text-sm sm:text-base text-[#564C3E]/85 leading-relaxed max-w-2xl mx-auto">
          Melihat langsung bagaimana kesuburan tanah vulkanik lereng Gunung
          Merapi memeluk kebun-kebun kopi kami di Desa Balerante.
        </p>
      </section>

      {/* 2. Centerpiece: Peta Interaktif Digital yang Lega & Penuh */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative">
          <BaleranteLeafletMap
            locations={activeLocations}
            activeLoc={activeLoc}
            onSelectLocation={(loc) => setActiveLoc(loc)}
            onOpenDetailModal={(loc) => setDetailModalLoc(loc)}
          />
        </div>

        {/* Bar Navigasi Simpel Bawah Peta */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#564C3E]/80 px-2">
          <p className="italic">
            * Klik salah satu zona warna untuk membaca data tanah, atau klik ikon
            cangkir ☕ untuk melihat kebun petani.
          </p>
          <button
            onClick={() => setShowOriginalMapModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8E9C57] hover:text-[#564C3E] underline cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Buka Peta Kartografi Asli (QGIS) &rarr;
          </button>
        </div>
      </section>

      {/* 3. Penjelasan 3 Karakter Warna yang Santai & Mengalir */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-[#B4AD78]/50">
        <div className="text-center mb-10">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#AC8B82] block mb-1">
            MEMAHAMI WARNA PETA
          </span>
          <h2 className="font-heading font-black text-2xl text-[#564C3E] uppercase tracking-wider">
            Tiga Zona Alami Lereng Balerante
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* S2 Hijau */}
          <div className="p-6 rounded-2xl bg-[#EFECE1] border border-[#B4AD78] space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#16A34A] shrink-0" />
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#564C3E]">
                S2 &mdash; Cukup Sesuai
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#564C3E]/80 leading-relaxed">
              Zona paling subur dengan tanah <em>Mollic Andosols</em> di
              ketinggian 900–1.150 mdpl. Di sinilah letak kebun utama Arabika
              dan Robusta kelompok tani kami.
            </p>
          </div>

          {/* S3 Kuning */}
          <div className="p-6 rounded-2xl bg-[#EFECE1] border border-[#B4AD78] space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#EAB308] shrink-0" />
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#564C3E]">
                S3 &mdash; Sesuai Marginal
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#564C3E]/80 leading-relaxed">
              Kawasan lereng sedang yang ditanami kopi dengan sistem
              agroforestri naungan pohon hutan dan pembuatan teras bangku penahan
              air.
            </p>
          </div>

          {/* N Merah */}
          <div className="p-6 rounded-2xl bg-[#EFECE1] border border-[#B4AD78] space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#DC2626] shrink-0" />
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#564C3E]">
                N &mdash; Sabuk Konservasi
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#564C3E]/80 leading-relaxed">
              Lereng curam atas mendekati puncak kawah Merapi. Kawasan ini tidak
              diolah dan dibiarkan alami sebagai pelindung ekosistem lereng.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Titik Kebun Petani di Balerante — Tampilan Kartu Bersih */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-[#B4AD78]/50">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#8E9C57] block mb-1">
              SEBARAN KEBUN BALERANTE
            </span>
            <h2 className="font-heading font-black text-2xl text-[#564C3E] uppercase tracking-wider">
              Blok Kebun Petani Mitra
            </h2>
          </div>
          <p className="text-xs text-[#564C3E]/70 max-w-sm sm:text-right">
            Setiap blok memiliki ketinggian dan karakter tanah vulkanik yang
            khas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeLocations.map((loc) => {
            const isSelected = activeLoc?.id === loc.id;
            return (
              <div
                key={loc.id}
                onClick={() => setActiveLoc(loc)}
                className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#564C3E] text-[#F6F4EC] border-[#8E9C57] shadow-xl scale-[1.01]"
                    : "bg-[#EFECE1] text-[#564C3E] border-[#B4AD78] hover:border-[#8E9C57]"
                }`}
              >
                <div>
                  <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-black/10">
                    <img
                      src={loc.foto}
                      alt={loc.nama_kebun}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#8E9C57] text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {loc.jenis_kopi || "Kopi Balerante"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#B4AD78] flex items-center gap-1">
                      <Mountain className="w-3 h-3 text-[#8E9C57]" />
                      Elevasi {loc.elevasi} mdpl &bull; Balerante
                    </span>
                    <h3
                      className={`font-heading font-extrabold text-base uppercase tracking-wider ${
                        isSelected ? "text-[#F6F4EC]" : "text-[#564C3E]"
                      }`}
                    >
                      {loc.nama_kebun}
                    </h3>
                    <p
                      className={`text-xs line-clamp-2 leading-relaxed mt-1 ${
                        isSelected ? "text-[#EFECE1]/80" : "text-[#564C3E]/80"
                      }`}
                    >
                      {loc.deskripsi}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#B4AD78]/30 flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${
                      isSelected ? "text-[#B4AD78]" : "text-[#564C3E]/70"
                    }`}
                  >
                    Petani: {loc.petani_nama?.split(" ")[0] || "Kelompok Tani"}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailModalLoc(loc);
                    }}
                    className={`font-extrabold uppercase tracking-wider flex items-center gap-1 hover:underline ${
                      isSelected ? "text-[#8E9C57]" : "text-[#8E9C57]"
                    }`}
                  >
                    Detail Kebun
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal Detail Kebun */}
      {detailModalLoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#564C3E]/80 backdrop-blur-xs p-4">
          <div className="bg-[#F6F4EC] text-[#564C3E] rounded-3xl border-2 border-[#8E9C57] max-w-lg w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="relative h-56 w-full">
              <img
                src={detailModalLoc.foto}
                alt={detailModalLoc.nama_kebun}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setDetailModalLoc(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#564C3E] border border-[#B4AD78] text-[#F6F4EC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-4 rounded-lg bg-[#8E9C57] text-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                Elevasi {detailModalLoc.elevasi} MDPL
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[11px] font-extrabold text-[#8E9C57] uppercase tracking-[0.18em]">
                  Desa Balerante, Kemalang, Klaten
                </span>
                <h3 className="font-heading font-black text-2xl text-[#564C3E] uppercase tracking-wider mt-1">
                  {detailModalLoc.nama_kebun}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-[#564C3E]/90 leading-relaxed">
                {detailModalLoc.deskripsi}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#EFECE1] border border-[#B4AD78]">
                  <span className="text-[#8E9C57] uppercase font-bold tracking-wider flex items-center gap-1">
                    <Sprout className="w-3.5 h-3.5" /> Varietas
                  </span>
                  <p className="font-bold text-[#564C3E] uppercase mt-0.5">
                    {detailModalLoc.jenis_kopi || "Arabika & Robusta"}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#EFECE1] border border-[#B4AD78]">
                  <span className="text-[#AC8B82] uppercase font-bold tracking-wider">
                    Koordinator
                  </span>
                  <p className="font-bold text-[#564C3E] uppercase mt-0.5">
                    {detailModalLoc.petani_nama || "Kelompok Tani"}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  onClick={() => {
                    const nama = detailModalLoc.nama_kebun;
                    setDetailModalLoc(null);
                    openWhatsApp(
                      `Halo Kelompok Tani Kopi Balerante, saya tertarik dengan kopi dari ${nama}.`
                    );
                  }}
                  className="btn-ssg"
                >
                  <MessageCircle className="w-4 h-4" />
                  Tanya Kopi Kebun Ini
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Peta Dokumen Asli QGIS */}
      {showOriginalMapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#564C3E]/85 backdrop-blur-sm p-4">
          <div className="bg-[#F6F4EC] text-[#564C3E] rounded-3xl border-2 border-[#8E9C57] max-w-2xl w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#B4AD78]">
              <div>
                <h3 className="font-heading font-black text-lg text-[#564C3E] uppercase tracking-wider">
                  Peta Referensi Kesesuaian Lahan Balerante (QGIS)
                </h3>
                <p className="text-xs text-[#564C3E]/80">
                  Kecamatan Kemalang, Kabupaten Klaten
                </p>
              </div>
              <button
                onClick={() => setShowOriginalMapModal(false)}
                className="p-2 rounded-xl border border-[#B4AD78] hover:bg-[#AC8B82] hover:text-white text-[#564C3E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-[#B4AD78] bg-white p-2">
              <img
                src="/peta-kesesuaian-lahan-balerante.jpg"
                alt="Peta Kesesuaian Lahan Balerante QGIS"
                className="w-full h-auto max-h-[60vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
