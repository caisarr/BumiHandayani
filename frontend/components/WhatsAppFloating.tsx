"use client";

import { MessageCircle, X, PhoneCall, MapPin, Clock } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

export default function WhatsAppFloating() {
  const {
    sellers,
    whatsappModalOpen,
    setWhatsappModalOpen,
    whatsappMessage,
    openWhatsApp,
    siteSettings,
  } = useAppStore();

  const handleSelectSeller = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, "");
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      whatsappMessage
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setWhatsappModalOpen(false);
  };

  return (
    <>
      {/* Floating Button Bottom Right */}
      <button
        onClick={() => openWhatsApp(siteSettings.whatsappDefaultMessage)}
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2 rounded-full bg-[var(--earth-olive)] hover:bg-[var(--earth-umber)] text-white px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xl hover:scale-105 transition-all duration-200 border-2 border-[var(--earth-khaki)] cursor-pointer"
        aria-label="Hubungi Penjual via WhatsApp"
      >
        <MessageCircle className="w-5 h-5 fill-white/20 text-white shrink-0" />
        <span className="font-heading font-extrabold text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em]">
          {siteSettings.header?.waButtonText || "Order via WA"}
        </span>
      </button>

      {/* Popup Pilih Penjual */}
      {whatsappModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--earth-umber)]/80 backdrop-blur-xs p-3 sm:p-4">
          <div className="bg-[var(--earth-cream)] text-[var(--earth-umber)] rounded-3xl border-2 border-[var(--earth-olive)] max-w-lg w-full p-4 sm:p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-[var(--earth-khaki)] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <img
                  src={siteSettings.header?.logoUrl || "/logo-kbh.jpg"}
                  alt="Logo KBH"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-[var(--earth-olive)] shrink-0"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-sm sm:text-base uppercase tracking-wider text-[var(--earth-umber)] leading-tight">
                    Pilih Kontak Kelompok Tani / Admin
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[var(--earth-umber)]/80 mt-0.5">
                    {siteSettings.header?.brandTitle || "Kopi Merapi Bumi Handayani"} &bull;{" "}
                    {siteSettings.header?.brandSubtitle || "Balerante"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWhatsappModalOpen(false)}
                className="p-1.5 sm:p-2 rounded-xl border border-[var(--earth-khaki)] hover:bg-[var(--earth-taupe)] hover:text-white text-[var(--earth-umber)] cursor-pointer shrink-0 ml-2"
                aria-label="Tutup Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Template Pesan Preview */}
            <div className="my-3 sm:my-4 p-3 sm:p-4 rounded-xl bg-black/5 text-[var(--earth-umber)] border-l-4 border-[var(--earth-olive)] shrink-0">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--earth-olive)] block mb-1">
                PESAN OTOMATIS WHATSAPP:
              </span>
              <p className="text-xs sm:text-sm text-[var(--earth-umber)] font-medium italic line-clamp-3">
                &ldquo;{whatsappMessage}&rdquo;
              </p>
            </div>

            {/* Daftar Penjual */}
            <div className="space-y-2.5 sm:space-y-3 overflow-y-auto pr-1 flex-1">
              {sellers.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelectSeller(s.whatsapp)}
                  className="coffee-card p-4 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={s.foto || "/logo-kbh.jpg"}
                      alt={s.nama}
                      className="w-12 h-12 rounded-xl object-cover border-2 border-[var(--earth-khaki)]"
                    />
                    <div>
                      <h4 className="font-heading font-extrabold text-xs sm:text-sm uppercase tracking-wider text-[var(--earth-cream)]">
                        {s.nama}
                      </h4>
                      <p className="text-[11px] text-[var(--earth-khaki)] font-bold mt-0.5">
                        {s.role}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[var(--earth-cream)]/80">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[var(--earth-olive)]" /> {s.area}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[var(--earth-taupe)]" />{" "}
                          {s.jam_operasional}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 w-9 h-9 rounded-full bg-[var(--earth-olive)] text-white flex items-center justify-center border border-[var(--earth-khaki)]">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
