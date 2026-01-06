"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Printer, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

// Helper format Rupiah
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

// Urutan kategori yang diinginkan (Sama seperti halaman Products)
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

  // Fungsi untuk memfilter produk berdasarkan kategori
  const getProductsByCategory = (category: string) => {
    return products.filter((p) => {
      const prodCat = p.category || "LAINNYA";
      return prodCat === category;
    });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 p-8 font-sans">
      {/* --- TOMBOL NAVIGASI (HILANG SAAT DI-PRINT) --- */}
      <div className="print:hidden flex justify-between items-center mb-8 max-w-4xl mx-auto">
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition font-medium"
        >
          <ArrowLeft size={20} /> Kembali ke Dashboard
        </Link>

        <button
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition"
        >
          <Printer size={20} /> Cetak Pricelist
        </button>
      </div>

      {/* --- KONTEN PRICELIST (KERTAS A4) --- */}
      <div className="max-w-[210mm] mx-auto bg-white print:w-full print:max-w-none">
        {/* HEADER KOP */}
        <div className="text-center border-b-4 border-double border-slate-800 pb-4 mb-8">
          <h1 className="text-3xl font-black tracking-wider uppercase mb-1">
            KOPERASI TRISAKTI BHAKTI NUSANTARA
          </h1>
          <h2 className="text-xl font-bold text-slate-600 uppercase">
            Daftar Harga Barang
          </h2>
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
              <div className="text-center py-8 text-slate-400 italic border border-dashed rounded-lg">
                Tidak ada data produk.
              </div>
            ) : (
              // ITERASI SETIAP KATEGORI
              CATEGORIES_ORDER.map((category) => {
                const categoryItems = getProductsByCategory(category);

                // Jika kategori ini tidak punya barang, jangan ditampilkan
                if (categoryItems.length === 0) return null;

                return (
                  <div key={category} className="break-inside-avoid">
                    {/* JUDUL KATEGORI */}
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-lg font-bold bg-slate-800 text-white px-4 py-1 rounded-r-lg uppercase tracking-wider print:bg-slate-200 print:text-black print:border-l-4 print:border-black">
                        {category}
                      </h3>
                      <div className="h-px bg-slate-200 flex-grow print:hidden"></div>
                    </div>

                    {/* TABEL PER KATEGORI */}
                    <div className="relative overflow-hidden rounded-lg border border-slate-200 mb-6">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="bg-slate-100 border-b-2 border-slate-300 text-slate-700 uppercase tracking-wide text-xs">
                            <th className="py-2 px-3 font-bold border-r border-slate-200 w-10 text-center">
                              No
                            </th>
                            <th className="py-2 px-3 font-bold border-r border-slate-200">
                              Nama Barang
                            </th>
                            <th className="py-2 px-3 font-bold border-r border-slate-200 text-center w-20">
                              Satuan
                            </th>
                            <th className="py-2 px-3 font-bold text-right w-32">
                              Harga
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {categoryItems.map((item, index) => (
                            <tr
                              key={item.id}
                              className="hover:bg-slate-50 print:hover:bg-transparent"
                            >
                              <td className="py-1.5 px-3 border-r border-slate-100 text-center text-slate-500 text-xs">
                                {index + 1}
                              </td>
                              <td className="py-1.5 px-3 border-r border-slate-100 font-bold text-slate-800">
                                {item.name}
                              </td>
                              <td className="py-1.5 px-3 border-r border-slate-100 text-center text-slate-600 text-xs uppercase">
                                {item.unit}
                              </td>
                              <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900 bg-slate-50/50">
                                {formatRupiah(item.price)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* FOOTER CATATAN */}
        <div className="mt-8 pt-4 border-t border-slate-300 text-xs text-slate-500 text-center italic print:fixed print:bottom-4 print:left-0 print:w-full print:bg-white">
          <p></p>
        </div>
      </div>

      {/* CSS KHUSUS PRINT */}
      <style jsx global>{`
        @media print {
          @page {
            margin: 10mm;
            size: auto;
          }
          body {
            background: white;
            color: black;
          }
          .print\\:hidden {
            display: none !important;
          }
          /* Mencegah tabel terpotong jelek saat pindah halaman */
          .break-inside-avoid {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
