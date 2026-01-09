"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Printer, ArrowLeft, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";

// Helper format Rupiah
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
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
    const now = new Date();
    setLastUpdated(
      now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  const fetchProducts = async () => {
    try {
      // Ambil semua produk
      const response = await api.get("/products?limit=1000");
      setProducts(response.data);
    } catch (error) {
      console.error("Gagal mengambil data produk:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getProductsByCategory = (category: string) => {
    return products.filter((p) => {
      const prodCat = p.category || "LAINNYA";
      return prodCat === category;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans">
      {/* --- TOMBOL NAVIGASI --- */}
      <div className="print:hidden flex justify-between items-center mb-8 max-w-[210mm] mx-auto">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition font-medium"
        >
          <ArrowLeft size={20} /> Kembali ke Dashboard
        </Link>

        <button
          onClick={handlePrint}
          className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg transition"
        >
          <Printer size={20} /> Cetak Laporan
        </button>
      </div>

      {/* --- KERTAS LAPORAN --- */}
      <div className="max-w-[210mm] mx-auto bg-white p-8 shadow-sm border border-slate-200 print:shadow-none print:border-none print:p-0 print:w-full">
        {/* HEADER KOP KHUSUS INTERNAL */}
        <div className="text-center border-b-4 border-double border-slate-800 pb-4 mb-8">
          <div className="flex items-center justify-center gap-2 mb-2 text-red-600 print:text-black">
            <ShieldAlert size={24} />
            <span className="font-bold uppercase tracking-widest text-xs border border-red-600 px-2 py-0.5 rounded print:border-black">
              Dokumen Internal (Rahasia)
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-wider uppercase mb-1">
            MASTER DATA HARGA & MODAL
          </h1>
          <p className="text-sm text-slate-500 mt-2 italic">
            Per Tanggal: {lastUpdated}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-slate-400" size={40} />
          </div>
        ) : (
          <div className="space-y-8">
            {products.length === 0 ? (
              <div className="text-center py-8 text-slate-400 italic">
                Tidak ada data produk.
              </div>
            ) : (
              CATEGORIES_ORDER.map((category) => {
                const categoryItems = getProductsByCategory(category);
                if (categoryItems.length === 0) return null;

                return (
                  <div key={category} className="break-inside-avoid">
                    {/* JUDUL KATEGORI */}
                    <div className="flex items-center gap-4 mb-3 mt-6">
                      <h3 className="text-md font-bold text-slate-700 border-b-2 border-slate-700 uppercase tracking-wider">
                        {category}
                      </h3>
                    </div>

                    {/* TABEL DATA */}
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b-2 border-slate-800 text-slate-700 uppercase tracking-wide text-[10px]">
                          <th className="py-1 px-1 font-bold w-8 text-center">
                            No
                          </th>
                          <th className="py-1 px-1 font-bold">Nama Barang</th>
                          <th className="py-1 px-1 font-bold text-center w-16">
                            Satuan
                          </th>
                          <th className="py-1 px-1 font-bold text-center w-16">
                            Stok
                          </th>
                          <th className="py-1 px-1 font-bold text-right w-24 bg-red-50 print:bg-transparent">
                            HPP (Beli)
                          </th>
                          <th className="py-1 px-1 font-bold text-right w-24 bg-green-50 print:bg-transparent">
                            Harga Jual
                          </th>
                          <th className="py-1 px-1 font-bold text-right w-24 text-slate-500">
                            Margin
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {categoryItems.map((item, index) => {
                          const margin = item.price - item.cost_price;
                          // Hitung persentase laba
                          const marginPercent =
                            item.cost_price > 0
                              ? ((margin / item.cost_price) * 100).toFixed(0)
                              : "0";

                          return (
                            <tr
                              key={item.id}
                              className="hover:bg-slate-50 print:hover:bg-transparent text-xs"
                            >
                              <td className="py-1.5 px-1 text-center text-slate-500">
                                {index + 1}
                              </td>
                              <td className="py-1.5 px-1 font-bold text-slate-800">
                                {item.name}
                              </td>
                              <td className="py-1.5 px-1 text-center text-slate-600 uppercase">
                                {item.unit}
                              </td>
                              <td className="py-1.5 px-1 text-center font-mono">
                                {item.stock}
                              </td>

                              {/* KOLOM HARGA BELI */}
                              <td className="py-1.5 px-1 text-right font-mono text-red-700 bg-red-50/50 print:bg-transparent">
                                {formatRupiah(item.cost_price)}
                              </td>

                              {/* KOLOM HARGA JUAL */}
                              <td className="py-1.5 px-1 text-right font-mono text-green-700 bg-green-50/50 print:bg-transparent">
                                {formatRupiah(item.price)}
                              </td>

                              {/* KOLOM MARGIN/LABA */}
                              <td className="py-1.5 px-1 text-right font-mono text-slate-500">
                                <span className="text-[10px] mr-1 text-slate-400">
                                  ({marginPercent}%)
                                </span>
                                {formatRupiah(margin)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <style jsx global>{`
        @media print {
          @page {
            margin: 10mm;
            size: auto;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .break-inside-avoid {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
