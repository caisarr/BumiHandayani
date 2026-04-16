"use client";

import { useState, useEffect, use } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Printer, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner"; // DITAMBAHKAN

// --- HELPER TERBILANG (Convert Angka ke Teks) ---
const terbilang = (angka: number): string => {
  const bil = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  let temp = "";

  if (angka < 12) {
    temp = " " + bil[angka];
  } else if (angka < 20) {
    temp = terbilang(angka - 10) + " Belas";
  } else if (angka < 100) {
    temp = terbilang(Math.floor(angka / 10)) + " Puluh" + terbilang(angka % 10);
  } else if (angka < 200) {
    temp = " Seratus" + terbilang(angka - 100);
  } else if (angka < 1000) {
    temp =
      terbilang(Math.floor(angka / 100)) + " Ratus" + terbilang(angka % 100);
  } else if (angka < 2000) {
    temp = " Seribu" + terbilang(angka - 1000);
  } else if (angka < 1000000) {
    temp =
      terbilang(Math.floor(angka / 1000)) + " Ribu" + terbilang(angka % 1000);
  } else if (angka < 1000000000) {
    temp =
      terbilang(Math.floor(angka / 1000000)) +
      " Juta" +
      terbilang(angka % 1000000);
  }

  return temp.trim();
};

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

// --- TYPE DATA ---
type InvoiceDetail = {
  header: {
    id: number;
    invoice_number: string;
    transaction_date: string;
    total_amount: number;
    status: string;
    issuer_name?: string;
    issuer_address?: string;
    issuer_phone?: string;
    contacts: {
      name: string;
      address?: string;
      phone?: string;
    } | null;
  };
};

export default function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/invoices/${id}/detail`);
        const invoiceData = res.data;
        setData(invoiceData);

        // Set document.title setelah data loaded agar siap di semua platform (Print to PDF, iOS, Android)
        const customerName = invoiceData.header.contacts?.name || "PELANGGAN";
        const txDate = new Date(invoiceData.header.transaction_date);
        const tanggal = txDate.getDate();
        const bulan = txDate.toLocaleDateString("id-ID", { month: "long" });
        document.title = `INV ${customerName} ${tanggal} ${bulan}`.toUpperCase();
      } catch (err) {
        console.error(err);
        alert("Data tidak ditemukan.");
        router.back();
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchInvoice();
  }, [id, router]);

  // --- PRINT HANDLER ---
  const handlePrint = () => {
    if (!data) return;

    // Pastikan title sudah benar sebelum print (re-set agar aman di semua platform)
    const customerName = data.header.contacts?.name || "PELANGGAN";
    const txDate = new Date(data.header.transaction_date);
    const tanggal = txDate.getDate();
    const bulan = txDate.toLocaleDateString("id-ID", { month: "long" });
    document.title = `INV ${customerName} ${tanggal} ${bulan}`.toUpperCase();

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      toast("Membuka mode cetak. Gunakan Share → Print di Safari jika dialog tidak muncul.", {
        duration: 4000, icon: "🖨️",
      });
      setTimeout(() => window.print(), 500);
    } else {
      window.print();
    }
  };

  if (loading) return null;
  if (!data) return null;

  const { header } = data;
  const textTerbilang = terbilang(header.total_amount) + " Rupiah";

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center py-8 print:bg-white print:py-0 print:m-0">
      {/* NAVBAR (Hidden on Print) */}
      <nav className="w-full max-w-[210mm] mb-6 flex justify-between items-center print:hidden px-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium"
        >
          <ArrowLeft size={20} /> Kembali
        </button>
        {/* DIBERIKAN onClick={handlePrint} */}
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-2 rounded-lg font-bold shadow-lg transition-all"
        >
          <Printer size={18} /> Cetak PDF
        </button>
      </nav>

      {/* --- KERTAS KUITANSI A5 LANDSCAPE --- */}
      <div className="glass-panel shadow-2xl print:shadow-none w-[210mm] h-[148mm] relative overflow-hidden border border-slate-200 print:border-none print:w-full print:max-w-none print:h-auto print:min-h-0 flex rounded-3xl print:rounded-none">
        {/* SIDEBAR DEKORATIF KIRI (Potongan Kuitansi) */}
        <div className="w-[15%] bg-slate-900 text-white flex flex-col justify-center items-center relative print:bg-slate-900 print:text-white">
          <div className="rotate-[-90deg] whitespace-nowrap text-xs font-mono tracking-[0.3em] opacity-50 uppercase">
            Bukti Pembayaran
          </div>
          {/* Lubang perforasi visual */}
          <div className="absolute right-[-6px] top-0 bottom-0 flex flex-col justify-between py-2 h-full">
            {[...Array(15)].map((_, i) => (
              <div key={i} className="w-3 h-3 rounded-full bg-white mb-4" />
            ))}
          </div>
        </div>

        {/* AREA KONTEN UTAMA */}
        <div className="flex-1 p-8 relative flex flex-col justify-between">
          {/* WATERMARK BACKGROUND */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
            <span className="text-[120px] font-black uppercase rotate-12">
              {header.status === "Paid" ? "LUNAS" : "BELUM LUNAS"}
            </span>
          </div>

          {/* STAMP LUNAS */}
          {header.status === "Paid" ? (
            <div className="absolute top-6 right-8 border-[4px] border-emerald-600 text-emerald-600 font-black text-4xl px-4 py-1 rounded opacity-80 -rotate-12 z-10 print:border-emerald-700 print:text-emerald-700">
              LUNAS
            </div>
          ) : (
            <div className="absolute top-6 right-8 border-[4px] border-amber-600 text-amber-600 font-black text-4xl px-4 py-1 rounded opacity-80 -rotate-12 z-10 print:border-amber-700 print:text-amber-700">
              BELUM LUNAS
            </div>
          )}

          {/* HEADER */}
          <div className="flex justify-between items-start border-b-2 border-slate-800 pb-3 mb-4">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
                KUITANSI
              </h1>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
                No: {header.invoice_number}/RCPT
              </p>
            </div>
            <div className="text-right text-xs text-slate-600">
              <p className="font-bold text-sm text-slate-900 uppercase">
                {header.issuer_name || "Koperasi Trisakti"}
              </p>
              <p className="max-w-[200px] leading-tight mt-1">
                {header.issuer_address || "Jawa Tengah, Indonesia"}
              </p>
            </div>
          </div>

          {/* FORM BODY */}
          <div className="flex-1 flex flex-col gap-3 text-sm relative z-0">
            {/* Diterima Dari */}
            <div className="flex items-baseline">
              <span className="w-32 font-bold text-slate-500 uppercase text-xs">
                Telah Terima Dari
              </span>
              <span className="flex-1 font-bold text-slate-900 text-base border-b border-slate-300 border-dotted pb-1 px-2">
                {header.contacts?.name || "Pelanggan Umum"}
              </span>
            </div>

            {/* Uang Sejumlah (Terbilang) */}
            <div className="flex items-baseline">
              <span className="w-32 font-bold text-slate-500 uppercase text-xs">
                Uang Sejumlah
              </span>
              <div className="flex-1 bg-slate-100 italic font-medium text-slate-800 px-3 py-1.5 rounded text-sm print:bg-transparent print:border print:border-slate-300">
                #{textTerbilang}#
              </div>
            </div>

            {/* Untuk Pembayaran */}
            <div className="flex items-baseline">
              <span className="w-32 font-bold text-slate-500 uppercase text-xs">
                Untuk Pembayaran
              </span>
              <span className="flex-1 text-slate-800 border-b border-slate-300 border-dotted pb-1 px-2 leading-tight">
                Pelunasan Invoice <strong>#{header.invoice_number}</strong>
              </span>
            </div>
          </div>

          {/* FOOTER & TOTAL */}
          <div className="mt-4 flex items-end justify-between">
            {/* BOX NOMINAL */}
            <div className="bg-slate-900 text-white px-6 py-2 rounded-l-full rounded-tr-lg shadow-lg print:bg-slate-900 print:text-white print:shadow-none">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Total Bayar
              </p>
              <p className="text-2xl font-mono font-bold tracking-wide">
                {formatRupiah(header.total_amount)}
              </p>
            </div>

            {/* TANDA TANGAN */}
            <div className="text-center">
              <p className="text-xs text-slate-500 mb-12">
                {" "}
                {new Date(header.transaction_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <div className="border-b border-slate-900 w-32 mx-auto"></div>
              <p className="text-xs font-bold text-slate-900 mt-1 uppercase">
                Koperasi
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- GLOBAL STYLES FOR PRINT --- */}
      {/* --- GLOBAL STYLES FOR PRINT --- */}
      <style jsx global>{`
        @media print {
          @page {
            size: A5 landscape;
            /* Beri sedikit margin agar garis tepi tidak hilang tertelan iPad */
            margin: 5mm;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            width: 100%;
            margin: 0;
          }
          nav {
            display: none !important;
          }
          .min-h-screen {
            min-height: 0 !important;
            display: block !important;
          }

          /* Paksa browser me-reset ukuran milimeter kaku dari Tailwind */
          .w-\\[210mm\\] {
            width: 100% !important;
            max-width: none !important;
          }
          .h-\\[148mm\\] {
            height: auto !important;
            min-height: 98vh !important; /* Gunakan vh alih-alih mm untuk iPad */
            border: none !important;
          }
          /* Pastikan ukuran elemen menyesuaikan box */
          * {
            box-sizing: border-box !important;
          }
        }
      `}</style>
    </div>
  );
}
