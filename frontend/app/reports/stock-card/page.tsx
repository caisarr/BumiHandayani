"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Search, Printer } from "lucide-react";

export default function StockCardPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);

  // Default tanggal: 1 bulan terakhir
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [dateRange, setDateRange] = useState({
    start: firstDay.toISOString().split("T")[0],
    end: today.toISOString().split("T")[0],
  });

  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 1. Fetch List Produk untuk Dropdown
  useEffect(() => {
    api.get("/products").then((res) => {
      setProducts(res.data);
      if (res.data.length > 0) setSelectedProduct(res.data[0].id);
    });
  }, []);

  // 2. Fungsi Ambil Data Kartu Stok
  const fetchReport = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    try {
      const res = await api.get("/reports/stock-card", {
        params: {
          product_id: selectedProduct,
          start_date: dateRange.start,
          end_date: dateRange.end,
        },
      });
      setReportData(res.data.lines);
    } catch (err) {
      console.error(err);
      alert("Gagal memuat laporan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Kartu Stok</h1>
        <p className="text-slate-500 mb-8">
          Riwayat detail pergerakan keluar-masuk barang
        </p>

        {/* Filter Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Pilih Produk
            </label>
            <select
              className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={selectedProduct || ""}
              onChange={(e) => setSelectedProduct(Number(e.target.value))}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              className="border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              className="border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
            />
          </div>

          <button
            onClick={fetchReport}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 transition disabled:bg-slate-300"
          >
            <Search size={18} /> {loading ? "Loading..." : "Lihat Data"}
          </button>
        </div>

        {/* Tabel Laporan */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-bold text-slate-700">Rincian Pergerakan</h3>
            <button
              onClick={() => window.print()}
              className="text-slate-500 hover:text-slate-800 flex items-center gap-1 text-sm print:hidden"
            >
              <Printer size={16} /> Print
            </button>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4">Tanggal</th>
                <th className="p-4">Tipe</th>
                <th className="p-4">Referensi</th>
                <th className="p-4 text-right text-green-600">Masuk</th>
                <th className="p-4 text-right text-red-600">Keluar</th>
                <th className="p-4 text-right font-bold">Saldo Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Silakan pilih produk dan klik Lihat Data
                  </td>
                </tr>
              ) : (
                reportData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-4 text-slate-800">{row.date}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold 
                                    ${
                                      row.type === "IN" ||
                                      row.type === "PURCHASE"
                                        ? "bg-green-100 text-green-700"
                                        : row.type === "OUT"
                                        ? "bg-red-100 text-red-700"
                                        : row.type === "ADJUSTMENT"
                                        ? "bg-amber-100 text-amber-700"
                                        : "bg-slate-100 text-slate-600"
                                    }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{row.ref}</td>
                    <td className="p-4 text-right font-medium text-green-700">
                      {row.in > 0 ? `+${row.in}` : "-"}
                    </td>
                    <td className="p-4 text-right font-medium text-red-700">
                      {row.out > 0 ? `-${row.out}` : "-"}
                    </td>
                    <td className="p-4 text-right font-bold text-slate-800 bg-slate-50">
                      {row.balance}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
