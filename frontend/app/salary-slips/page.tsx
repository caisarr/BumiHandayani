"use client";

import { useState } from "react";
import {
  Printer,
  RefreshCcw,
  Copy,
  Eraser,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import CurrencyInput from "@/components/CurrencyInput";

// --- Tipe Data ---
type SlipData = {
  receivedBy: string;
  for: string;
  amount: number;
};

type GlobalSettings = {
  title: string;
  subtitle: string;
  date: string;
  signerTitle: string;
  signerName: string;
};

// --- Helper Format Rupiah ---
const formatRupiah = (num: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

// --- Helper Terbilang (Untuk Profesionalitas) ---
const terbilang = (x: number): string => {
  const angka = [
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

  if (x < 12) return " " + angka[x];
  if (x < 20) return terbilang(x - 10) + " Belas";
  if (x < 100)
    return terbilang(Math.floor(x / 10)) + " Puluh" + terbilang(x % 10);
  if (x < 200) return " Seratus" + terbilang(x - 100);
  if (x < 1000)
    return terbilang(Math.floor(x / 100)) + " Ratus" + terbilang(x % 100);
  if (x < 2000) return " Seribu" + terbilang(x - 1000);
  if (x < 1000000)
    return terbilang(Math.floor(x / 1000)) + " Ribu" + terbilang(x % 1000);
  if (x < 1000000000)
    return (
      terbilang(Math.floor(x / 1000000)) + " Juta" + terbilang(x % 1000000)
    );
  if (x < 1000000000000)
    return (
      terbilang(Math.floor(x / 1000000000)) +
      " Milyar" +
      terbilang(x % 1000000000)
    );
  return "";
};

const getTerbilang = (num: number) => {
  if (num === 0) return "";
  return terbilang(num).trim() + " Rupiah";
};

// --- KOMPONEN INPUT TRANSAKSI (Didefinisikan DI LUAR agar tidak re-render/bug fokus) ---
const TransactionForm = ({
  data,
  setData,
}: {
  data: SlipData;
  setData: (d: SlipData) => void;
}) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
          Nama Penerima
        </label>
        <input
          type="text"
          placeholder="Nama Pegawai / Anggota"
          className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          value={data.receivedBy}
          onChange={(e) => setData({ ...data, receivedBy: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
          Keterangan (Untuk)
        </label>
        <textarea
          rows={3}
          placeholder="Contoh: Gaji Pokok, Tunjangan, dll..."
          className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          value={data.for}
          onChange={(e) => setData({ ...data, for: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
          Nominal (Rp)
        </label>
        <div className="p-1 border border-slate-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 bg-slate-50">
          <CurrencyInput
            value={data.amount}
            onValueChange={(vals) =>
              setData({ ...data, amount: vals.floatValue || 0 })
            }
            className="w-full bg-transparent text-xl font-bold text-slate-800 px-2 py-1 outline-none text-right"
          />
        </div>
        <p className="text-[10px] text-slate-400 mt-1 italic">
          * Terbilang akan otomatis muncul di slip.
        </p>
      </div>
    </div>
  );
};

// --- KOMPONEN SLIP (Tampilan Preview/Cetak) ---
const SlipComponent = ({
  data,
  settings,
  label,
}: {
  data: SlipData;
  settings: GlobalSettings;
  label: string;
}) => (
  <div className="border-2 border-slate-900 p-6 h-[125mm] relative flex flex-col justify-between bg-white text-black">
    {/* Label Penanda Area */}
    <div className="absolute top-2 left-2 text-[8px] text-slate-300 font-mono select-none print:hidden uppercase tracking-widest border border-slate-100 px-1 rounded">
      {label}
    </div>

    {/* Header Kop */}
    <div className="text-center border-b-4 border-double border-slate-900 pb-2 mb-2">
      <h1 className="text-xl font-black tracking-wider uppercase leading-tight font-serif text-slate-900">
        {settings.title}
      </h1>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 mt-1">
        {settings.subtitle}
      </p>
    </div>

    {/* Content Body */}
    <div className="flex-1 space-y-3 px-2 py-1 font-serif text-sm">
      {/* Tanggal */}
      <div className="flex justify-end mb-4">
        <p className="text-sm">
          Semarang,{" "}
          <span className="font-bold border-b border-black px-2 min-w-[100px] inline-block text-center">
            {settings.date}
          </span>
        </p>
      </div>

      {/* Baris 1: Diterima */}
      <div className="flex items-start">
        <div className="w-32 font-bold shrink-0">Telah Diterima :</div>
        <div className="flex-1 border-b border-dotted border-slate-400 pb-1 font-bold uppercase relative min-h-[1.5rem] text-slate-800">
          {data.receivedBy}
        </div>
      </div>

      {/* Baris 2: Untuk */}
      <div className="flex items-start">
        <div className="w-32 font-bold shrink-0">Untuk :</div>
        <div className="flex-1 border-b border-dotted border-slate-400 pb-1 min-h-[1.5em] whitespace-pre-wrap leading-snug text-slate-800">
          {data.for}
        </div>
      </div>

      {/* Baris 3: Nominal & Terbilang (TAMPILAN BARU) */}
      <div className="mt-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          {/* Kotak Angka */}
          <div className="border-2 border-slate-800 bg-slate-50 px-4 py-2 rounded-md min-w-[180px] flex items-center justify-between shadow-sm">
            <span className="font-bold text-slate-500 text-xs mr-2">Rp</span>
            <span className="font-black text-xl font-mono text-slate-900 tracking-tight">
              {data.amount > 0
                ? new Intl.NumberFormat("id-ID").format(data.amount)
                : "-"}
            </span>
          </div>

          {/* Terbilang */}
          <div className="flex-1 w-full bg-slate-100/50 p-2 border-l-4 border-slate-300 italic text-xs text-slate-600 leading-tight">
            <span className="font-bold not-italic text-[10px] text-slate-400 uppercase mr-1">
              Terbilang:
            </span>
            {data.amount > 0 ? (
              <span className="capitalize font-medium text-slate-800">
                "{getTerbilang(data.amount)}"
              </span>
            ) : (
              "................................"
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Footer / Tanda Tangan */}
    <div className="flex justify-between items-end px-4 mt-1">
      <div className="text-center w-40">
        <p className="text-[10px] font-bold mb-14 text-slate-500 uppercase tracking-wider">
          Penerima
        </p>
        <p className="font-bold border-b border-black uppercase text-sm">
          {data.receivedBy || "( ........................... )"}
        </p>
      </div>

      <div className="text-center w-40">
        <p className="text-[10px] font-bold mb-14 text-slate-500 uppercase tracking-wider">
          {settings.signerTitle}
        </p>
        <p className="font-bold border-b border-black uppercase text-sm">
          {settings.signerName}
        </p>
      </div>
    </div>
  </div>
);

// --- MAIN PAGE COMPONENT ---
export default function SalarySlipPage() {
  // 1. STATE PENGATURAN UMUM
  const [settings, setSettings] = useState<GlobalSettings>({
    title: "KOPERASI TRISAKTI BHAKTI NUSANTARA",
    subtitle: "BUKTI PENGELUARAN KAS / SLIP GAJI",
    date: new Date().toISOString().split("T")[0],
    signerTitle: "Ketua Koperasi",
    signerName: "H. Ketua Koperasi",
  });

  // 2. STATE DATA SLIP
  const emptySlip: SlipData = { receivedBy: "", for: "", amount: 0 };

  const [slipTop, setSlipTop] = useState<SlipData>({ ...emptySlip });
  const [slipBottom, setSlipBottom] = useState<SlipData>({ ...emptySlip });
  const [activeTab, setActiveTab] = useState<"top" | "bottom">("top");

  // --- ACTIONS ---
  const handleReset = () => {
    if (confirm("Reset data transaksi?")) {
      setSlipTop({ ...emptySlip });
      setSlipBottom({ ...emptySlip });
      setActiveTab("top");
    }
  };

  const copyTopToBottom = () => {
    setSlipBottom({ ...slipTop });
    alert("Data Slip Atas berhasil disalin ke Bawah!");
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 pb-20">
      {/* HEADER CONTROL */}
      <div className="print:hidden bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Cetak Slip Gaji
            </h1>
            <p className="text-xs text-slate-500">
              Isi Data Slip Atas & Bawah, lalu Cetak (2 Slip per A4).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-sm flex items-center gap-2 transition"
            >
              <Eraser size={16} /> Reset
            </button>
            <button
              onClick={() => window.print()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg flex items-center gap-2 transition"
            >
              <Printer size={18} /> Cetak (A4)
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 print:block print:p-0 print:m-0">
        {/* KOLOM KIRI (INPUT) */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
          {/* Pengaturan Kop */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <RefreshCcw size={14} /> Pengaturan Umum
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <input
                type="date"
                className="w-full border rounded px-2 py-1.5 text-sm"
                value={settings.date}
                onChange={(e) =>
                  setSettings({ ...settings, date: e.target.value })
                }
              />
              <input
                type="text"
                className="w-full border rounded px-2 py-1.5 text-sm"
                placeholder="Nama Penanda Tangan"
                value={settings.signerName}
                onChange={(e) =>
                  setSettings({ ...settings, signerName: e.target.value })
                }
              />
            </div>
            <details className="mt-2">
              <summary className="text-xs text-blue-600 cursor-pointer hover:underline">
                Edit Judul Kop...
              </summary>
              <div className="mt-2 space-y-2">
                <input
                  type="text"
                  className="w-full border rounded px-2 py-1 text-xs"
                  value={settings.title}
                  onChange={(e) =>
                    setSettings({ ...settings, title: e.target.value })
                  }
                />
                <input
                  type="text"
                  className="w-full border rounded px-2 py-1 text-xs"
                  value={settings.subtitle}
                  onChange={(e) =>
                    setSettings({ ...settings, subtitle: e.target.value })
                  }
                />
              </div>
            </details>
          </div>

          {/* Input Tabs */}
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="flex border-b border-slate-100">
              <button
                onClick={() => setActiveTab("top")}
                className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === "top" ? "bg-blue-50 text-blue-600 border-b-2 border-blue-600" : "text-slate-500 hover:bg-slate-50"}`}
              >
                <ArrowUp size={16} /> Atas
              </button>
              <button
                onClick={() => setActiveTab("bottom")}
                className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === "bottom" ? "bg-blue-50 text-blue-600 border-b-2 border-blue-600" : "text-slate-500 hover:bg-slate-50"}`}
              >
                <ArrowDown size={16} /> Bawah
              </button>
            </div>
            <div className="p-6">
              {activeTab === "top" ? (
                <TransactionForm data={slipTop} setData={setSlipTop} />
              ) : (
                <div className="space-y-4">
                  <button
                    onClick={copyTopToBottom}
                    className="w-full py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-amber-100 transition"
                  >
                    <Copy size={14} /> Salin dari Atas
                  </button>
                  <TransactionForm data={slipBottom} setData={setSlipBottom} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (PREVIEW) */}
        <div className="lg:col-span-8 print:w-full">
          <div className="bg-white shadow-2xl mx-auto print:shadow-none print:mx-0 w-[210mm] min-h-[297mm] p-[10mm] print:p-0 flex flex-col items-center print:block">
            {/* CONTAINER KHUSUS PRINT */}
            <div className="w-full h-full flex flex-col justify-between print:h-[290mm]">
              {/* Slip Atas */}
              <div
                onClick={() => setActiveTab("top")}
                className={`cursor-pointer transition w-full ${activeTab === "top" ? "ring-2 ring-blue-500 ring-offset-4 print:ring-0" : "hover:opacity-80"}`}
              >
                <SlipComponent
                  data={slipTop}
                  settings={settings}
                  label="Slip Atas"
                />
              </div>

              {/* Garis Potong */}
              <div className="w-full border-b border-dashed border-slate-300 relative my-2 print:my-4 flex items-center justify-center">
                <span className="bg-white px-2 text-[8px] text-slate-400 font-mono tracking-widest absolute">
                  GUNTING DI SINI
                </span>
              </div>

              {/* Slip Bawah */}
              <div
                onClick={() => setActiveTab("bottom")}
                className={`cursor-pointer transition w-full ${activeTab === "bottom" ? "ring-2 ring-blue-500 ring-offset-4 print:ring-0" : "hover:opacity-80"}`}
              >
                <SlipComponent
                  data={slipBottom}
                  settings={settings}
                  label="Slip Bawah"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0mm;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:h-\\[290mm\\] {
            height: 290mm !important;
          }
        }
      `}</style>
    </div>
  );
}
