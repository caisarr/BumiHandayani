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

export default function PricelistPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    fetchProducts();
    // Set tanggal hari ini sebagai tanggal update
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
      // Ambil semua produk (limit besar agar terambil semua)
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
        <div className="text-center border-b-4 border-double border-slate-800 pb-4 mb-6">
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

        {/* TABEL HARGA */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-slate-400" size={40} />
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-100 border-b-2 border-slate-300 text-slate-700 uppercase tracking-wide">
                  <th className="py-3 px-4 font-bold border-r border-slate-200 w-12 text-center">
                    No
                  </th>
                  <th className="py-3 px-4 font-bold border-r border-slate-200">
                    Nama Barang
                  </th>
                  <th className="py-3 px-4 font-bold border-r border-slate-200 text-center w-24">
                    Satuan
                  </th>
                  <th className="py-3 px-4 font-bold text-right w-40">Harga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-8 text-slate-400 italic"
                    >
                      Tidak ada data produk.
                    </td>
                  </tr>
                ) : (
                  products.map((item, index) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 print:hover:bg-transparent"
                    >
                      <td className="py-2 px-4 border-r border-slate-100 text-center text-slate-500">
                        {index + 1}
                      </td>
                      <td className="py-2 px-4 border-r border-slate-100 font-bold text-slate-800">
                        {item.name}
                      </td>
                      <td className="py-2 px-4 border-r border-slate-100 text-center text-slate-600">
                        {item.unit}
                      </td>
                      <td className="py-2 px-4 text-right font-mono font-bold text-slate-900 bg-slate-50/50">
                        {formatRupiah(item.price)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* FOOTER CATATAN */}
        <div className="mt-8 text-xs text-slate-500 text-center print:fixed print:bottom-4 print:left-0 print:w-full">
          <p>
            * Harga dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya.
          </p>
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
        }
      `}</style>
    </div>
  );
}
