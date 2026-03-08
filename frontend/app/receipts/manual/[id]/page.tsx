"use client";

import { useState, useEffect, use } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast"; // DITAMBAHKAN

// Helper Terbilang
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
  if (angka < 12) temp = " " + bil[angka];
  else if (angka < 20) temp = terbilang(angka - 10) + " Belas";
  else if (angka < 100)
    temp = terbilang(Math.floor(angka / 10)) + " Puluh" + terbilang(angka % 10);
  else if (angka < 200) temp = " Seratus" + terbilang(angka - 100);
  else if (angka < 1000)
    temp =
      terbilang(Math.floor(angka / 100)) + " Ratus" + terbilang(angka % 100);
  else if (angka < 2000) temp = " Seribu" + terbilang(angka - 1000);
  else if (angka < 1000000)
    temp =
      terbilang(Math.floor(angka / 1000)) + " Ribu" + terbilang(angka % 1000);
  else if (angka < 1000000000)
    temp =
      terbilang(Math.floor(angka / 1000000)) +
      " Juta" +
      terbilang(angka % 1000000);
  return temp.trim();
};

export default function ManualReceiptPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api
      .get(`/manual-receipts/${id}`)
      .then((res) => setData(res.data))
      .catch(() => router.back());
  }, [id]);

  // --- IPAD PRINT HANDLER (DITAMBAHKAN) ---
  const handlePrint = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      toast(
        "Membuka mode cetak. Gunakan Share -> Print di Safari jika dialog tidak muncul.",
        { duration: 4000, icon: "🖨️" },
      );
      setTimeout(() => window.print(), 500);
    } else {
      window.print();
    }
  };

  if (!data) return null;

  const textTerbilang = terbilang(data.amount) + " Rupiah";

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center py-8 print:bg-white print:p-0">
      <nav className="w-full max-w-[210mm] mb-6 flex justify-between items-center print:hidden px-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-600 font-medium"
        >
          <ArrowLeft size={20} /> Kembali
        </button>
        {/* DIBERIKAN onClick={handlePrint} */}
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2 rounded-lg font-bold shadow-lg"
        >
          <Printer size={18} /> Cetak
        </button>
      </nav>

      {/* --- KERTAS KUITANSI --- */}
      <div className="glass-panel shadow-2xl print:shadow-none w-[210mm] h-[148mm] relative overflow-hidden border border-slate-200 print:bg-white print:border-none print:w-full print:h-full flex rounded-3xl print:rounded-none">
        {/* SIDEBAR */}
        <div className="w-[15%] bg-slate-800 text-white flex flex-col justify-center items-center relative">
          <div className="rotate-[-90deg] whitespace-nowrap text-xs font-mono tracking-[0.3em] opacity-50 uppercase">
            Manual Receipt
          </div>
          <div className="absolute right-[-6px] top-0 bottom-0 flex flex-col justify-between py-2 h-full">
            {[...Array(15)].map((_, i) => (
              <div key={i} className="w-3 h-3 rounded-full bg-white mb-4" />
            ))}
          </div>
        </div>

        {/* CONTENT */}
        <div className="flex-1 p-8 relative flex flex-col justify-between">
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
            <span className="text-[120px] font-black uppercase rotate-12">
              LUNAS
            </span>
          </div>
          <div className="absolute top-6 right-8 border-[4px] border-emerald-600 text-emerald-600 font-black text-4xl px-4 py-1 rounded opacity-80 -rotate-12 z-10 print:border-emerald-700 print:text-emerald-700">
            LUNAS
          </div>

          <div className="flex justify-between items-start border-b-2 border-slate-800 pb-3 mb-4">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
                KUITANSI
              </h1>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
                No: {data.receipt_number}
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-4 text-sm relative z-0">
            <div className="flex items-baseline">
              <span className="w-32 font-bold text-slate-500 uppercase text-xs">
                Telah Terima Dari
              </span>
              <span className="flex-1 font-bold text-slate-900 text-base border-b border-slate-300 border-dotted pb-1 px-2">
                {data.received_from}
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-32 font-bold text-slate-500 uppercase text-xs">
                Uang Sejumlah
              </span>
              <div className="flex-1 bg-slate-100 italic font-medium text-slate-800 px-3 py-1.5 rounded text-sm print:bg-transparent print:border print:border-slate-300">
                #{textTerbilang}#
              </div>
            </div>
            <div className="flex items-baseline">
              <span className="w-32 font-bold text-slate-500 uppercase text-xs">
                Untuk Pembayaran
              </span>
              <span className="flex-1 text-slate-800 border-b border-slate-300 border-dotted pb-1 px-2 leading-tight">
                {data.description}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between">
            <div className="bg-slate-900 text-white px-6 py-2 rounded-l-full rounded-tr-lg shadow-lg print:bg-slate-900 print:text-white print:shadow-none">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Total Bayar
              </p>
              <p className="text-2xl font-mono font-bold tracking-wide">
                Rp {data.amount.toLocaleString("id-ID")}
              </p>
            </div>
            <div className="text-center min-w-[150px]">
              <p className="text-xs text-slate-500 mb-12">
                Jakarta,{" "}
                {new Date(data.transaction_date).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <div className="border-b border-slate-900 w-full mx-auto"></div>
              {/* MENAMPILKAN NAMA PENERIMA DARI DATABASE */}
              <p className="text-xs font-bold text-slate-900 mt-1 uppercase">
                {data.recipient_name || "Yayasan"}
              </p>
            </div>
          </div>
        </div>
      </div>
      <style jsx global>{`
        @media print {
          @page {
            size: A5 landscape;
            margin: 0;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          nav {
            display: none !important;
          }
          .min-h-screen {
            min-height: 0 !important;
            display: block !important;
          }
          .w-\\[210mm\\] {
            width: 100% !important;
            max-width: none !important;
          }
          .h-\\[148mm\\] {
            height: 100vh !important;
            border: none !important;
          }
        }
      `}</style>
    </div>
  );
}
