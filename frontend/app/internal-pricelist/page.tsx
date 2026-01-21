"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Printer,
  ArrowLeft,
  Loader2,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

// FORMATTER ANGKA PRESISI
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  })
    .format(value)
    .replace("Rp", ""); // Hilangkan "Rp" untuk hemat tempat di tabel padat
};

const CATEGORIES_ORDER = [
  "KARBOHIDRAT",
  "BUMBU",
  "SAYUR",
  "PROTEIN",
  "KEDELAI",
  "BUAH",
  "SNACK",
  "OPERASIONAL",
  "LAINNYA",
];

export default function InternalPricelistPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    fetchProducts();
    setLastUpdated(
      new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products?limit=2000");
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getProductsByCategory = (cat: string) =>
    products.filter((p) => (p.category || "LAINNYA") === cat);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans print:p-0 print:bg-white">
      {/* NAVIGASI */}
      <div className="print:hidden max-w-[297mm] mx-auto mb-6 flex justify-between items-center">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium"
        >
          <ArrowLeft size={20} /> Kembali ke Dashboard
        </Link>
        <button
          onClick={() => window.print()}
          className="bg-slate-800 hover:bg-black text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg transition"
        >
          <Printer size={18} /> Cetak Laporan (Landscape)
        </button>
      </div>

      {/* KERTAS LANDSCAPE */}
      <div className="max-w-[297mm] mx-auto bg-white p-8 shadow border border-slate-200 print:shadow-none print:border-none print:p-0 print:w-full">
        {/* HEADER LAPORAN ANALISA */}
        <div className="flex justify-between items-end border-b-4 border-slate-800 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-widest text-slate-800">
              Analisa Harga & Margin
            </h1>
            <p className="text-slate-500 font-medium">
              Koperasi Trisakti Bhakti Nusantara
            </p>
          </div>
          <div className="text-right">
            <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded text-sm font-mono font-bold print:border print:border-slate-300">
              Update: {lastUpdated}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-slate-300" size={40} />
          </div>
        ) : (
          <div className="space-y-6">
            {CATEGORIES_ORDER.map((category) => {
              const items = getProductsByCategory(category);
              if (items.length === 0) return null;

              return (
                <div key={category} className="break-inside-avoid">
                  {/* LABEL KATEGORI */}
                  <h3 className="text-sm font-bold text-white bg-slate-800 inline-block px-3 py-1 mb-2 uppercase tracking-wider print:text-black print:bg-slate-200">
                    {category}
                  </h3>

                  {/* TABEL PADAT & INFORMATIF */}
                  <table className="w-full text-xs border-collapse border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 uppercase tracking-tight print:bg-slate-200">
                        <th className="border p-1 w-8 text-center">No</th>
                        <th className="border p-1 text-left">Nama Barang</th>
                        <th className="border p-1 w-12 text-center">Unit</th>
                        <th className="border p-1 w-24 text-right bg-red-50 text-red-800 print:bg-transparent print:text-black">
                          HPP (Beli)
                        </th>
                        <th className="border p-1 w-24 text-right bg-green-50 text-green-800 print:bg-transparent print:text-black">
                          Harga Jual
                        </th>
                        <th className="border p-1 w-24 text-right font-bold text-slate-700">
                          Margin (Rp)
                        </th>
                        <th className="border p-1 w-12 text-right font-bold text-slate-700">
                          %
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, idx) => {
                        const margin = item.price - item.cost_price;
                        const percent =
                          item.cost_price > 0
                            ? (margin / item.cost_price) * 100
                            : 0;
                        const isLoss = margin < 0;
                        const isLowMargin = percent < 10 && !isLoss; // Warning jika margin < 10%

                        return (
                          <tr
                            key={item.id}
                            className="hover:bg-yellow-50 print:hover:bg-transparent"
                          >
                            <td className="border border-slate-200 p-1 text-center text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="border border-slate-200 p-1 font-semibold text-slate-800">
                              {item.name}
                            </td>
                            <td className="border border-slate-200 p-1 text-center uppercase text-[10px] text-slate-500">
                              {item.unit}
                            </td>

                            {/* HPP (Tabular Nums agar lurus) */}
                            <td className="border border-slate-200 p-1 text-right font-mono tabular-nums text-red-700 bg-red-50/30 print:bg-transparent">
                              {formatRupiah(item.cost_price)}
                            </td>

                            {/* JUAL */}
                            <td className="border border-slate-200 p-1 text-right font-mono tabular-nums font-bold text-green-700 bg-green-50/30 print:bg-transparent">
                              {formatRupiah(item.price)}
                            </td>

                            {/* MARGIN RP */}
                            <td
                              className={`border border-slate-200 p-1 text-right font-mono tabular-nums font-bold ${isLoss ? "text-red-600 bg-red-100" : "text-slate-700"}`}
                            >
                              {isLoss
                                ? `(${formatRupiah(Math.abs(margin))})`
                                : formatRupiah(margin)}
                            </td>

                            {/* PERSENTASE */}
                            <td
                              className={`border border-slate-200 p-1 text-right font-bold ${isLoss ? "text-red-600" : isLowMargin ? "text-orange-500" : "text-blue-600"}`}
                            >
                              {percent.toFixed(0)}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>
        )}

        {/* LEGEND / KETERANGAN */}
        <div className="mt-8 flex gap-6 text-[10px] uppercase font-bold text-slate-500 print:fixed print:bottom-4 print:left-8">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 bg-red-100 border border-red-300"></span>{" "}
            Margin Negatif (Rugi)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 text-orange-500">●</span> Margin {"<"} 10%
            (Tipis)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 text-blue-600">●</span> Margin Sehat
          </span>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
