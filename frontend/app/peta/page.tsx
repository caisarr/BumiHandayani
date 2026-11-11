"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
  Flame,
  Ruler,
  Square,
  ShieldAlert,
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";
import { LocationItem, DEFAULT_SITE_SETTINGS } from "@/lib/coffeeData";
import { getDistanceToMerapi } from "@/lib/geospatialUtils";

// Dynamically import Leaflet Map to avoid SSR issues
const BaleranteLeafletMap = dynamic(
  () => import("@/components/BaleranteLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] sm:h-[620px] bg-[var(--earth-cream)] rounded-3xl flex flex-col items-center justify-center gap-3 text-[var(--earth-umber)] border border-[var(--earth-khaki)]">
        <div className="w-9 h-9 border-3 border-[var(--earth-olive)] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--earth-olive)]">
          Menyiapkan WebGIS Peta Balerante...
        </p>
      </div>
    ),
  }
);

function PetaSebaranContent() {
  const { locations, openWhatsApp, siteSettings } = useAppStore();
  const petaCfg = siteSettings.petaPage || DEFAULT_SITE_SETTINGS.petaPage;
  const searchParams = useSearchParams();
  const kebunParam = searchParams.get("kebun") || searchParams.get("id");

  // Seluruh titik kebun dari store (termasuk yang ditambahkan/diubah di Admin Panel)
  const activeLocations = locations;

  const [activeLoc, setActiveLoc] = useState<LocationItem | null>(
    activeLocations[0] || null
  );
  const [detailModalLoc, setDetailModalLoc] = useState<LocationItem | null>(
    null
  );
  const [showOriginalMapModal, setShowOriginalMapModal] = useState(false);

  // Sinkronkan activeLoc & detailModalLoc apabila data locations diperbarui dari Admin Panel
  useEffect(() => {
    if (activeLocations.length === 0) {
      setActiveLoc(null);
      return;
    }
    setActiveLoc((prev) => {
      if (!prev) return activeLocations[0];
      return activeLocations.find((l) => l.id === prev.id) || activeLocations[0];
    });
    setDetailModalLoc((prev) => {
      if (!prev) return null;
      return activeLocations.find((l) => l.id === prev.id) || null;
    });
  }, [activeLocations]);

  // Dynamic deep-linking: Jika URL memiliki parameter ?kebun=id atau ?id=id
  useEffect(() => {
    if (!kebunParam || activeLocations.length === 0) return;
    const found = activeLocations.find(
      (l) =>
        l.id === kebunParam ||
        l.nama_kebun.toLowerCase().includes(kebunParam.toLowerCase()) ||
        l.petani_nama?.toLowerCase().includes(kebunParam.toLowerCase())
    );
    if (found) {
      setActiveLoc(found);
    }
  }, [kebunParam, activeLocations]);

  // Update active location sekaligus sinkronisasi ke URL parameter secara dinamis
  const handleSelectLocation = (loc: LocationItem) => {
    setActiveLoc(loc);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("kebun", loc.id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const krbDetail = detailModalLoc
    ? getDistanceToMerapi(detailModalLoc.latitude, detailModalLoc.longitude)
    : null;

  return (
    <div className="min-h-screen bg-[var(--earth-cream)] text-[var(--earth-umber)] pb-24">
      {/* 1. Relaxed Header Statement */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8 text-center">
        <span className="text-xs font-extrabold uppercase tracking-[0.26em] text-[var(--earth-olive)] block mb-3">
          {petaCfg.badge || "WEBGIS KESESUAIAN LAHAN • DESA BALERANTE • LERENG MERAPI"}
        </span>
        <h1 className="font-heading font-black text-3xl sm:text-5xl text-[var(--earth-umber)] uppercase tracking-[0.04em] leading-tight">
          {petaCfg.title || "Peta Kebun, Kesesuaian Lahan & KRB Merapi"}
        </h1>
        <div className="w-16 h-[3px] bg-[var(--earth-khaki)] mx-auto my-5" />
        <p className="text-sm sm:text-base text-[var(--earth-umber)]/85 leading-relaxed max-w-2xl mx-auto">
          {petaCfg.description || `Eksplorasi geospasial interaktif kesuburan tanah vulkanik, ${activeLocations.length} titik kebun kopi petani Balerante, radius bahaya erupsi (KRB Merapi), serta pengukuran jarak dan luas lahan secara digital.`}
        </p>
      </section>

      {/* 2. Centerpiece: WebGIS Interaktif Digital */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative">
          <BaleranteLeafletMap
            locations={activeLocations}
            activeLoc={activeLoc}
            onSelectLocation={(loc) => handleSelectLocation(loc)}
            onOpenDetailModal={(loc) => {
              handleSelectLocation(loc);
              setDetailModalLoc(loc);
            }}
          />
        </div>

        {/* Bar Navigasi & Fitur Bawah Peta */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--earth-umber)]/80 px-2">
          <p className="italic">
            💡 <strong>Panduan WebGIS:</strong> Klik zona warna untuk data
            tanah, aktifkan tombol <strong>&ldquo;Buffer KRB Merapi&rdquo;</strong> untuk melihat radius bahaya kawah, atau gunakan <strong>&ldquo;Ukur Jarak/Luas&rdquo;</strong> untuk mengukur langsung di peta.
          </p>
          <button
            onClick={() => setShowOriginalMapModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--earth-olive)] hover:text-[var(--earth-umber)] underline cursor-pointer shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Peta Asli QGIS &rarr;
          </button>
        </div>
      </section>

      {/* 3. Penjelasan 3 Karakter Warna Zonasi Kesesuaian Lahan */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-[var(--earth-khaki)]/50">
        <div className="text-center mb-10">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[var(--earth-olive)] block mb-1">
            ANALISIS SPASIAL KESESUAIAN LAHAN
          </span>
          <h2 className="font-heading font-black text-2xl text-[var(--earth-umber)] uppercase tracking-wider">
            Tiga Zona Kesesuaian Lahan Kopi
          </h2>
          <p className="text-xs text-[var(--earth-umber)]/75 max-w-lg mx-auto mt-2">
            Berdasarkan hasil analisis tumpang susun (overlay) parameter jenis
            tanah, lereng, pH, dan curah hujan di QGIS.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* S2 Hijau */}
          <div className="p-6 rounded-2xl bg-[var(--earth-cream)] border border-[var(--earth-khaki)] space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#16A34A] shrink-0" />
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[var(--earth-umber)]">
                S2 &mdash; Cukup Sesuai
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[var(--earth-umber)]/80 leading-relaxed">
              Zona paling subur dengan tanah <em>Mollic Andosols</em> di
              ketinggian 900–1.150 mdpl. Di sinilah letak kebun utama Arabika
              dan Robusta kelompok tani kami.
            </p>
          </div>

          {/* S3 Kuning */}
          <div className="p-6 rounded-2xl bg-[var(--earth-cream)] border border-[var(--earth-khaki)] space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#EAB308] shrink-0" />
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[var(--earth-umber)]">
                S3 &mdash; Sesuai Marginal
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[var(--earth-umber)]/80 leading-relaxed">
              Kawasan lereng sedang yang ditanami kopi dengan sistem
              agroforestri naungan pohon hutan dan pembuatan teras bangku penahan
              air.
            </p>
          </div>

          {/* N Merah */}
          <div className="p-6 rounded-2xl bg-[var(--earth-cream)] border border-[var(--earth-khaki)] space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[#DC2626] shrink-0" />
              <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[var(--earth-umber)]">
                N &mdash; Sabuk Konservasi
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[var(--earth-umber)]/80 leading-relaxed">
              Lereng curam atas mendekati puncak kawah Merapi. Kawasan ini tidak
              diolah dan dibiarkan alami sebagai pelindung ekosistem lereng.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Analisis Mitigasi Bencana Erupsi: Buffer KRB Merapi */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-10 border-t border-[var(--earth-khaki)]/40">
        <div className="text-center mb-8">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#DC2626] block mb-1">
            MITIGASI VULKANIK &amp; BUFFER SPASIAL
          </span>
          <h2 className="font-heading font-black text-2xl text-[var(--earth-umber)] uppercase tracking-wider flex items-center justify-center gap-2">
            <Flame className="w-5 h-5 text-[#DC2626]" />
            Zonasi Kawasan Rawan Bencana (KRB) Merapi
          </h2>
          <p className="text-xs text-[var(--earth-umber)]/75 max-w-xl mx-auto mt-2">
            Standar mitigasi geologi PVMBG / BPPTKG untuk memetakan keterancaman
            wilayah terhadap awan panas, lontaran batu, dan banjir lahar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-[#FEE2E2]/60 border border-red-300 space-y-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-black uppercase tracking-wider">
              KRB III (Radius 0 - 5 km)
            </span>
            <h3 className="font-heading font-bold text-sm text-red-950 uppercase">
              Zona Sangat Rawan
            </h3>
            <p className="text-xs text-red-900/80 leading-relaxed">
              Sering terlanda awan panas (<em>wedhus gembel</em>), aliran lava,
              dan lontaran batu pijar. Tidak diizinkan hunian permanen; kebun
              lereng atas dikelola dengan kewaspadaan status Merapi.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#FFEDD5]/60 border border-orange-300 space-y-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-black uppercase tracking-wider">
              KRB II (Radius 5 - 7 km)
            </span>
            <h3 className="font-heading font-bold text-sm text-orange-950 uppercase">
              Zona Rawan Sedang
            </h3>
            <p className="text-xs text-orange-900/80 leading-relaxed">
              Berpotensi terlanda awan panas dan hujan abu lebat saat erupsi
              besar. Sebagian besar kebun kopi produktif Desa Balerante berada
              pada zona transisi ini dan memperoleh kesuburan mineral vulkanik.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#FEF9C3]/60 border border-yellow-300 space-y-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#CA8A04] text-white text-[10px] font-black uppercase tracking-wider">
              KRB I (Radius 7 - 10 km)
            </span>
            <h3 className="font-heading font-bold text-sm text-yellow-950 uppercase">
              Zona Waspada Alur Lahar
            </h3>
            <p className="text-xs text-yellow-900/80 leading-relaxed">
              Kawasan hilir yang berpotensi terlanda banjir lahar dingin di
              sepanjang lembah sungai (seperti Kali Woro dan Kali Talang) serta
              hujan abu tipis.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Titik Kebun Petani di Balerante — 11 Titik Riil GPS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-[var(--earth-khaki)]/50">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[var(--earth-olive)] block mb-1">
              KETERTELUSURAN GEOSPASIAL (TRACEABILITY)
            </span>
            <h2 className="font-heading font-black text-2xl text-[var(--earth-umber)] uppercase tracking-wider">
              {activeLocations.length} Titik Lahan Kopi Balerante
            </h2>
          </div>
          <p className="text-xs text-[var(--earth-umber)]/70 max-w-sm sm:text-right">
            Setiap blok kebun memiliki data elevasi GPS, koordinat WGS84, dan
            jarak langsung ke kawah aktif Gunung Merapi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeLocations.map((loc) => {
            const isSelected = activeLoc?.id === loc.id;
            const krb = getDistanceToMerapi(loc.latitude, loc.longitude);

            return (
              <div
                key={loc.id}
                onClick={() => handleSelectLocation(loc)}
                className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between ${isSelected
                    ? "bg-[var(--earth-umber)] text-[var(--earth-cream)] border-[var(--earth-olive)] shadow-xl scale-[1.01]"
                    : "bg-[var(--earth-cream)] text-[var(--earth-umber)] border-[var(--earth-khaki)] hover:border-[var(--earth-olive)]"
                  }`}
              >
                <div>
                  <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-black/10">
                    <img
                      src={loc.foto}
                      alt={loc.nama_kebun}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[var(--earth-olive)] text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {loc.jenis_kopi || "Arabika Merapi"}
                    </span>
                    <span
                      className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full ${krb.badgeBg} text-white text-[9px] font-black uppercase tracking-wider shadow-sm`}
                    >
                      {krb.krbZone.split(" ")[0]} ({krb.distanceKm} km)
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-[var(--earth-khaki)]">
                      <span className="flex items-center gap-1">
                        <Mountain className="w-3 h-3 text-[var(--earth-olive)]" />
                        {loc.elevasi} mdpl
                      </span>
                      <span>&bull;</span>
                      <span className="text-[#EA580C] flex items-center gap-1">
                        <Flame className="w-3 h-3 text-[#EA580C]" />
                        {krb.distanceKm} km ke Kawah
                      </span>
                    </div>

                    <h3
                      className={`font-heading font-extrabold text-base uppercase tracking-wider ${isSelected ? "text-[var(--earth-cream)]" : "text-[var(--earth-umber)]"
                        }`}
                    >
                      {loc.nama_kebun}
                    </h3>
                    <p
                      className={`text-xs line-clamp-2 leading-relaxed mt-1 ${isSelected ? "text-[var(--earth-cream)]/80" : "text-[var(--earth-umber)]/80"
                        }`}
                    >
                      {loc.deskripsi}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--earth-khaki)]/30 flex items-center justify-between text-xs">
                  <span
                    className={`font-semibold ${isSelected ? "text-[var(--earth-khaki)]" : "text-[var(--earth-umber)]/70"
                      }`}
                  >
                    Petani: {loc.petani_nama?.split(" ")[0] || "Kelompok Tani"}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectLocation(loc);
                      setDetailModalLoc(loc);
                    }}
                    className={`font-extrabold uppercase tracking-wider flex items-center gap-1 hover:underline ${isSelected ? "text-[var(--earth-olive)]" : "text-[var(--earth-olive)]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--earth-umber)]/80 backdrop-blur-xs p-4">
          <div className="bg-[var(--earth-cream)] text-[var(--earth-umber)] rounded-3xl border-2 border-[var(--earth-olive)] max-w-lg w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="relative h-56 w-full">
              <img
                src={detailModalLoc.foto}
                alt={detailModalLoc.nama_kebun}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setDetailModalLoc(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[var(--earth-umber)] border border-[var(--earth-khaki)] text-[var(--earth-cream)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-4 flex gap-2">
                <span className="rounded-lg bg-[var(--earth-olive)] text-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                  Elevasi {detailModalLoc.elevasi} MDPL
                </span>
                {krbDetail && (
                  <span
                    className={`rounded-lg ${krbDetail.badgeBg} text-white px-2.5 py-1 text-xs font-black uppercase tracking-wider`}
                  >
                    🌋 {krbDetail.distanceKm} km ke Kawah
                  </span>
                )}
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[11px] font-extrabold text-[var(--earth-olive)] uppercase tracking-[0.18em]">
                  {detailModalLoc.desa}, {detailModalLoc.kecamatan},{" "}
                  {detailModalLoc.kabupaten}
                </span>
                <h3 className="font-heading font-black text-2xl text-[var(--earth-umber)] uppercase tracking-wider mt-1">
                  {detailModalLoc.nama_kebun}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-[var(--earth-umber)]/90 leading-relaxed">
                {detailModalLoc.deskripsi}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--earth-cream)] border border-[var(--earth-khaki)]">
                  <span className="text-[var(--earth-olive)] uppercase font-bold tracking-wider flex items-center gap-1">
                    <Sprout className="w-3.5 h-3.5" /> Varietas &amp; Luas
                  </span>
                  <p className="font-bold text-[var(--earth-umber)] uppercase mt-0.5">
                    {detailModalLoc.jenis_kopi || "Arabika & Robusta"}{" "}
                    {detailModalLoc.luas_kebun
                      ? `(${detailModalLoc.luas_kebun} Ha)`
                      : ""}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--earth-cream)] border border-[var(--earth-khaki)]">
                  <span className="text-[var(--earth-taupe)] uppercase font-bold tracking-wider">
                    Koordinator
                  </span>
                  <p className="font-bold text-[var(--earth-umber)] uppercase mt-0.5">
                    {detailModalLoc.petani_nama || "Kelompok Tani"}
                  </p>
                </div>

                {/* Box Khusus KRB Merapi */}
                {krbDetail && (
                  <div className="p-3 rounded-xl bg-[var(--earth-cream)] border border-[var(--earth-khaki)] col-span-2 space-y-1">
                    <span className="text-[#EA580C] uppercase font-extrabold tracking-wider flex items-center gap-1 text-[11px]">
                      <Flame className="w-3.5 h-3.5 text-[#EA580C]" /> Analisis Geospasial Kawah Merapi
                    </span>
                    <p className="font-bold text-[var(--earth-umber)] text-xs">
                      Jarak: <strong>{krbDetail.distanceKm} km</strong> &bull; Status:{" "}
                      <span style={{ color: krbDetail.color }}>
                        {krbDetail.krbZone}
                      </span>
                    </p>
                    <p className="text-[11px] text-[var(--earth-umber)]/75 leading-relaxed">
                      Lokasi lahan mendapatkan pasokan mineral tanah vulkanik Andosol yang kaya hara dari erupsi Merapi, menghasilkan cita rasa kopi yang manis, lembut, dan berkarakter khas.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 flex-wrap">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--earth-umber)]/85 backdrop-blur-sm p-4">
          <div className="bg-[var(--earth-cream)] text-[var(--earth-umber)] rounded-3xl border-2 border-[var(--earth-olive)] max-w-2xl w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--earth-khaki)]">
              <div>
                <h3 className="font-heading font-black text-lg text-[var(--earth-umber)] uppercase tracking-wider">
                  {petaCfg.qgisMapTitle || "Peta Referensi Kesesuaian Lahan Balerante (QGIS)"}
                </h3>
                <p className="text-xs text-[var(--earth-umber)]/80">
                  Kecamatan Kemalang, Kabupaten Klaten
                </p>
              </div>
              <button
                onClick={() => setShowOriginalMapModal(false)}
                className="p-2 rounded-xl border border-[var(--earth-khaki)] hover:bg-[var(--earth-taupe)] hover:text-white text-[var(--earth-umber)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-[var(--earth-khaki)] bg-white p-2">
              <img
                src={petaCfg.qgisMapImage || "/peta-kesesuaian-lahan-balerante.jpg"}
                alt={petaCfg.qgisMapTitle || "Peta Kesesuaian Lahan Balerante QGIS"}
                className="w-full h-auto max-h-[60vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PetaSebaranPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--earth-cream)] py-20 flex flex-col items-center justify-center gap-3 text-[var(--earth-umber)]">
          <div className="w-9 h-9 border-3 border-[var(--earth-olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--earth-olive)]">
            Memuat WebGIS Balerante...
          </p>
        </div>
      }
    >
      <PetaSebaranContent />
    </Suspense>
  );
}
