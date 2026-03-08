"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Printer, ArrowLeft, Loader2, Tag } from "lucide-react";
import Link from "next/link";

// FORMATTER
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace("Rp", "Rp ");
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

export default function PricelistPage() {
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
    <div className="min-h-screen bg-transparent text-slate-900 p-6 font-sans print:p-0 print:bg-white">
      {/* TOMBOL NAVIGASI (Print Hidden) */}
      <div className="print:hidden max-w-[210mm] mx-auto mb-6 flex justify-between items-center">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Dashboard
        </Link>
        <button
          onClick={() => window.print()}
          className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow hover:bg-black transition"
        >
          <Printer size={16} /> Cetak (Compact)
        </button>
      </div>

      {/* KERTAS A4 (Compact Style) */}
      <div className="max-w-[210mm] mx-auto bg-white shadow-xl min-h-[297mm] p-8 print:shadow-none print:w-full print:max-w-none print:min-w-0 print:min-h-0 print:p-0 print:m-0">
        {/* HEADER SIMPLE & PADAT */}
        <div className="border-b-2 border-slate-800 pb-3 mb-5 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-serif font-black uppercase tracking-wide text-slate-900">
              Koperasi Trisakti
            </h1>
            <p className="text-xs font-bold tracking-[0.2em] text-slate-500 uppercase mt-1">
              Bhakti Nusantara
            </p>
          </div>
          <div className="text-right">
            <h2 className="text-lg font-bold text-slate-800 uppercase flex items-center justify-end gap-2">
              Daftar Harga
            </h2>
            <p className="text-[10px] text-slate-500">
              Per:{" "}
              <span className="font-mono font-bold text-slate-700">
                {lastUpdated}
              </span>
            </p>
          </div>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-slate-300" size={32} />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 italic border border-dashed rounded">
            Data kosong.
          </div>
        ) : (
          <div className="space-y-5">
            {CATEGORIES_ORDER.map((category) => {
              const items = getProductsByCategory(category);
              if (items.length === 0) return null;

              return (
                <div key={category} className="break-inside-avoid">
                  {/* JUDUL KATEGORI KECIL TAPI TEGAS */}
                  <div className="flex items-center gap-2 mb-1.5 border-b border-slate-200 pb-1">
                    <span className="bg-slate-800 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider print:bg-slate-200 print:text-black">
                      {category}
                    </span>
                  </div>

                  {/* TABEL RAPAT (DENSE) */}
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-[10px] uppercase text-slate-500 tracking-wider border-b border-slate-300">
                        <th className="py-1 px-1 w-8 text-center font-bold">
                          No
                        </th>
                        <th className="py-1 px-1 font-bold">Nama Barang</th>
                        <th className="py-1 px-1 w-16 text-center font-bold">
                          Unit
                        </th>
                        <th className="py-1 px-1 w-24 text-right font-bold">
                          Harga
                        </th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-slate-800">
                      {items.map((item, idx) => {
                        // LOGIKA FUTURE PRICE
                        // Jika ada harga minggu depan, pakai itu. Jika tidak, pakai harga normal.
                        const displayPrice =
                          item.future_price && item.future_price > 0
                            ? item.future_price
                            : item.price;

                        return (
                          <tr
                            key={item.id}
                            className="border-b border-slate-50 hover:bg-slate-50 print:border-slate-200"
                          >
                            <td className="py-1 px-1 text-center text-slate-400 font-mono text-[10px]">
                              {idx + 1}
                            </td>
                            <td className="py-1 px-1 font-semibold">
                              {item.name}
                            </td>
                            <td className="py-1 px-1 text-center text-[10px] uppercase text-slate-500">
                              {item.unit}
                            </td>
                            {/* Angka Rata Kanan & Font Mono */}
                            <td className="py-1 px-1 text-right font-mono font-bold tabular-nums">
                              {formatRupiah(displayPrice)}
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

        {/* FOOTER MINI */}
        <div className="mt-8 border-t border-slate-300 pt-2 text-center text-[10px] text-slate-400 print:fixed print:bottom-2 print:left-0 print:w-full">
          <p>
            Dicetak otomatis dari sistem. Harga dapat berubah sewaktu-waktu.
          </p>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            width: 100%;
            margin: 0;
            padding: 0;
          }
          .print\\:hidden {
            display: none !important;
          }
          * {
            box-sizing: border-box !important;
          }
        }
      `}</style>
    </div>
  );
}
