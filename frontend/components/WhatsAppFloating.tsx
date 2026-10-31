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
      {/* Floating Button Bottom Right (#8E9C57 Olive Moss + #564C3E Umber) */}
      <button
        onClick={() =>
          openWhatsApp(
            "Halo Kelompok Petani Kopi Merapi Bumi Handayani Balerante, saya tertarik memesan kopi."
          )
        }
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2 rounded-full bg-[#8E9C57] hover:bg-[#564C3E] text-white px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xl hover:scale-105 transition-all duration-200 border-2 border-[#B4AD78] cursor-pointer"
        aria-label="Hubungi Penjual via WhatsApp"
      >
        <MessageCircle className="w-5 h-5 fill-white/20 text-white shrink-0" />
        <span className="font-heading font-extrabold text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.15em]">
          Order via WA
        </span>
      </button>

      {/* Popup Pilih Penjual */}
      {whatsappModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#564C3E]/80 backdrop-blur-xs p-3 sm:p-4">
          <div className="bg-[#F6F4EC] text-[#564C3E] rounded-3xl border-2 border-[#8E9C57] max-w-lg w-full p-4 sm:p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-[#B4AD78] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <img
                  src="/logo-kbh.jpg"
                  alt="Logo KBH"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-[#8E9C57] shrink-0"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-sm sm:text-base uppercase tracking-wider text-[#564C3E] leading-tight">
                    Pilih Kontak Kelompok Tani / Admin
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#564C3E]/80 mt-0.5">
                    Kopi Merapi Bumi Handayani &bull; Balerante
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWhatsappModalOpen(false)}
                className="p-1.5 sm:p-2 rounded-xl border border-[#B4AD78] hover:bg-[#AC8B82] hover:text-white text-[#564C3E] cursor-pointer shrink-0 ml-2"
                aria-label="Tutup Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Template Pesan Preview */}
            <div className="my-3 sm:my-4 p-3 sm:p-4 rounded-xl bg-[#EFECE1] text-[#564C3E] border-l-4 border-[#8E9C57] shrink-0">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#8E9C57] block mb-1">
                PESAN OTOMATIS WHATSAPP:
              </span>
              <p className="text-xs sm:text-sm text-[#564C3E] font-medium italic line-clamp-3">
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
                      src={s.foto}
                      alt={s.nama}
                      className="w-12 h-12 rounded-xl object-cover border-2 border-[#B4AD78]"
                    />
                    <div>
                      <h4 className="font-heading font-extrabold text-xs sm:text-sm uppercase tracking-wider text-[#F6F4EC]">
                        {s.nama}
                      </h4>
                      <p className="text-[11px] text-[#B4AD78] font-bold mt-0.5">
                        {s.role}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#EFECE1]/80">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#8E9C57]" /> {s.area}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#AC8B82]" />{" "}
                          {s.jam_operasional}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 w-9 h-9 rounded-full bg-[#8E9C57] text-white flex items-center justify-center border border-[#B4AD78]">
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
