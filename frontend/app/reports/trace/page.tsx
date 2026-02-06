"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Search,
  Package,
  TrendingUp,
  DollarSign,
  Calendar,
  User,
  FileText,
  AlertCircle,
  ArrowLeft,
  Wallet,
  Printer,
  MapPin,
  Building2,
} from "lucide-react";
import Link from "next/link";

interface SalesHistoryItem {
  date: string;
  invoice_number: string;
  customer: string;
  quantity: number;
  price_per_unit: number;
  cost_per_unit: number;
  total: number;
  profit: number;
}

interface TraceData {
  found: boolean;
  product_name?: string;
  product_unit?: string;
  summary?: {
    total_qty_sold: number;
    total_revenue: number;
    total_profit: number;
    transaction_count: number;
  };
  sales_history?: SalesHistoryItem[];
  message?: string;
}

export default function TraceItemPage() {
  const [query, setQuery] = useState("Susu anak pintar");
  const [data, setData] = useState<TraceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setData(null);

    try {
      const res = await api.get("/reports/trace-item", {
        params: { name: query },
      });
      setData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const formatMoney = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10 font-sans text-slate-800 print:bg-white print:p-0 print:m-0 print:text-xs">
      {/* CSS KHUSUS PRINT: Mengatur kertas A4 dan margin */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 15mm;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          /* Paksa background hilang, ganti border */
          .no-print-bg {
            background-color: white !important;
            border: 1px solid #ccc !important;
          }
        }
      `}</style>

      <div className="max-w-6xl mx-auto space-y-8 print:max-w-none print:space-y-4 print:w-full">
        {/* --- KOP SURAT (Hanya Tampil Saat Print) --- */}
        <div className="hidden print:flex flex-col items-center pb-2 mb-4 border-b-4 border-double border-slate-800">
          <h1 className="text-xl font-bold uppercase tracking-widest text-black mb-1">
            KOPERASI TRISAKTI BHAKTI
          </h1>
          <p className="text-xs text-slate-600 flex items-center gap-2">
            Jl. Raya Koperasi No. 123, Semarang, Jawa Tengah | Telp: (024)
            123456
          </p>
          <p className="text-xs font-bold text-slate-900 mt-2 uppercase tracking-wider bg-slate-100 px-4 py-1 rounded-full border border-slate-300">
            Laporan Analisa Produk
          </p>
        </div>

        {/* --- HEADER LAYAR (Disembunyikan saat Print) --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex items-start gap-4">
            <Link
              href="/reports"
              className="mt-1 p-2 bg-white border border-slate-200 hover:bg-slate-50 hover:border-blue-300 hover:text-blue-600 rounded-lg transition-all shadow-sm"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Pelacakan Produk
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Analisis penjualan, pendapatan, dan margin keuntungan per item.
              </p>
            </div>
          </div>

          <button
            onClick={() => window.print()}
            disabled={!data?.found}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            <Printer size={18} />
            <span className="font-medium">Cetak Laporan</span>
          </button>
        </div>

        {/* --- SEARCH BAR (Disembunyikan saat Print) --- */}
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 max-w-2xl mx-auto print:hidden focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1 group">
              <Search
                className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors"
                size={20}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama produk..."
                className="w-full pl-12 pr-4 py-3 bg-transparent border-none rounded-xl focus:outline-none text-slate-800 placeholder:text-slate-400 font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-xl font-semibold transition-all shadow-md hover:shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Mencari..." : "Telusuri"}
            </button>
          </form>
        </div>

        {/* --- HASIL PENCARIAN --- */}
        {loading ? (
          <div className="text-center py-20 animate-pulse print:hidden">
            <div className="bg-slate-200 w-16 h-16 rounded-full mx-auto mb-4"></div>
            <div className="h-4 bg-slate-200 rounded w-48 mx-auto mb-2"></div>
            <div className="h-3 bg-slate-100 rounded w-32 mx-auto"></div>
          </div>
        ) : data ? (
          data.found ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 print:space-y-4 print:block">
              {/* HEADER PRODUK */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 print:border print:border-slate-400 print:shadow-none print:p-4 print:rounded-lg">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 print:hidden">
                  <Package size={32} />
                </div>
                <div className="print:w-full">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 print:text-lg print:uppercase">
                        {data.product_name}
                      </h2>
                      <p className="text-sm text-slate-500 mt-1 print:text-xs">
                        Laporan detail riwayat penjualan produk.
                      </p>
                    </div>
                    <div className="text-right hidden print:block">
                      <p className="text-xs text-slate-500">Dicetak Tanggal:</p>
                      <p className="text-sm font-bold">
                        {new Date().toLocaleDateString("id-ID")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 text-sm text-slate-500 mt-2 print:mt-1 print:text-xs print:border-t print:border-slate-200 print:pt-2">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium print:bg-white print:px-0 print:text-black">
                      Satuan: <strong>{data.product_unit}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* STATS CARDS (Grid 4 Kolom) */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:grid-cols-4 print:gap-2">
                {/* Card 1 */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-400 print:shadow-none print:p-2 no-print-bg">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Terjual
                  </p>
                  <p className="text-2xl font-bold text-slate-900 print:text-lg">
                    {data.summary?.total_qty_sold}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      {data.product_unit}
                    </span>
                  </p>
                </div>

                {/* Card 2 */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-400 print:shadow-none print:p-2 no-print-bg">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Omzet
                  </p>
                  <p className="text-2xl font-bold text-slate-900 print:text-lg">
                    {formatMoney(data.summary?.total_revenue || 0)}
                  </p>
                </div>

                {/* Card 3 (Profit) */}
                <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100 shadow-sm print:border-slate-400 print:shadow-none print:p-2 no-print-bg">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 print:text-black mb-1">
                    Profit
                  </p>
                  <p className="text-2xl font-bold text-emerald-700 print:text-black print:text-lg">
                    {formatMoney(data.summary?.total_profit || 0)}
                  </p>
                </div>

                {/* Card 4 */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-400 print:shadow-none print:p-2 no-print-bg">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Transaksi
                  </p>
                  <p className="text-2xl font-bold text-slate-900 print:text-lg">
                    {data.summary?.transaction_count}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      x
                    </span>
                  </p>
                </div>
              </div>

              {/* TABEL DATA */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:border print:border-slate-400 print:shadow-none">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center print:bg-slate-100 print:border-slate-300 print:py-2 print:px-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2 print:text-sm">
                    Riwayat Transaksi
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left print:text-xs">
                    <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 print:bg-white print:text-black print:border-slate-400">
                      <tr>
                        <th className="px-6 py-3 print:px-2 print:py-1 print:border-r print:border-slate-300">
                          Tanggal
                        </th>
                        <th className="px-6 py-3 print:px-2 print:py-1 print:border-r print:border-slate-300">
                          Invoice
                        </th>
                        <th className="px-6 py-3 print:px-2 print:py-1 print:border-r print:border-slate-300">
                          Pelanggan
                        </th>
                        <th className="px-6 py-3 text-right print:px-2 print:py-1 print:border-r print:border-slate-300">
                          Qty
                        </th>
                        <th className="px-6 py-3 text-right print:px-2 print:py-1 print:border-r print:border-slate-300">
                          Harga
                        </th>
                        <th className="px-6 py-3 text-right text-emerald-600 print:text-black print:px-2 print:py-1 print:border-r print:border-slate-300">
                          Profit
                        </th>
                        <th className="px-6 py-3 text-right print:px-2 print:py-1">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 print:divide-slate-300">
                      {data.sales_history && data.sales_history.length > 0 ? (
                        data.sales_history.map((row, idx) => (
                          <tr
                            key={idx}
                            className="hover:bg-slate-50 transition-colors print:hover:bg-white"
                          >
                            <td className="px-6 py-3 font-medium text-slate-600 whitespace-nowrap print:px-2 print:py-1 print:border-r print:border-slate-300">
                              {formatDate(row.date)}
                            </td>
                            <td className="px-6 py-3 print:px-2 print:py-1 print:border-r print:border-slate-300">
                              <span className="text-slate-900 font-mono text-xs">
                                {row.invoice_number}
                              </span>
                            </td>
                            <td className="px-6 py-3 print:px-2 print:py-1 print:border-r print:border-slate-300">
                              <span className="text-slate-700 truncate max-w-[150px] block">
                                {row.customer}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-right font-bold text-slate-700 print:px-2 print:py-1 print:border-r print:border-slate-300">
                              {row.quantity}
                            </td>
                            <td className="px-6 py-3 text-right text-slate-500 print:px-2 print:py-1 print:text-black print:border-r print:border-slate-300">
                              {formatMoney(row.price_per_unit)}
                            </td>
                            <td className="px-6 py-3 text-right font-bold text-emerald-600 bg-emerald-50/30 print:bg-white print:text-black print:px-2 print:py-1 print:border-r print:border-slate-300">
                              {formatMoney(row.profit)}
                            </td>
                            <td className="px-6 py-3 text-right font-bold text-slate-800 print:px-2 print:py-1">
                              {formatMoney(row.total)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={7}
                            className="p-12 text-center text-slate-400"
                          >
                            Belum ada data penjualan.
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200 font-bold text-slate-800 print:bg-white print:border-t-2 print:border-slate-800">
                      <tr>
                        <td
                          colSpan={3}
                          className="px-6 py-4 text-right print:px-2 print:py-2 print:text-xs"
                        >
                          TOTAL AKHIR
                        </td>
                        <td className="px-6 py-4 text-right print:px-2 print:py-2 print:text-xs">
                          {data.summary?.total_qty_sold}
                        </td>
                        <td className="px-6 py-4 text-right print:px-2 print:py-2 print:text-xs">
                          -
                        </td>
                        <td className="px-6 py-4 text-right text-emerald-700 print:text-black print:px-2 print:py-2 print:text-xs">
                          {formatMoney(data.summary?.total_profit || 0)}
                        </td>
                        <td className="px-6 py-4 text-right print:px-2 print:py-2 print:text-xs">
                          {formatMoney(data.summary?.total_revenue || 0)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* FOOTER PRINT (Tanda Tangan) */}
              <div className="hidden print:flex justify-end mt-8 pt-4">
                <div className="text-center w-40">
                  <p className="text-xs text-slate-600 mb-12">
                    Semarang,{" "}
                    {new Date().toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <p className="text-xs font-bold border-t border-slate-800 pt-1 inline-block px-4 w-full">
                    Admin Keuangan
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 print:hidden">
              <div className="bg-white p-8 rounded-full shadow-sm mb-4">
                <Search size={48} className="text-slate-200" />
              </div>
              <h3 className="text-xl font-bold text-slate-700">
                Produk Tidak Ditemukan
              </h3>
              <p className="text-slate-500 max-w-md text-center mt-2">
                Pastikan nama produk yang Anda ketik sudah benar. Sistem
                mencocokkan nama secara otomatis.
              </p>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-slate-400 print:hidden opacity-50">
            <Building2 size={80} className="mb-6 text-slate-200" />
            <p className="font-medium text-lg">
              Mulai dengan mencari nama produk di atas
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
