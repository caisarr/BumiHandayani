"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { ArrowLeft, FileText, ShoppingCart, RefreshCw } from "lucide-react";

// Helper Format Rupiah
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

export default function TransactionHistoryPage() {
  const [activeTab, setActiveTab] = useState<"invoices" | "purchases">(
    "invoices"
  );
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Fungsi ambil data
  const fetchData = async () => {
    setLoading(true);
    try {
      // Panggil endpoint sesuai Tab yang aktif
      const endpoint = activeTab === "invoices" ? "/invoices" : "/purchases";
      const res = await axios.get(`http://localhost:8000${endpoint}`);
      setData(res.data);
    } catch (error) {
      console.error("Gagal ambil data", error);
    } finally {
      setLoading(false);
    }
  };

  // Ambil data setiap kali Tab berubah
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="bg-white p-2 rounded shadow hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Riwayat Transaksi
            </h1>
            <p className="text-sm text-gray-500">
              Pantau semua penjualan dan belanja stok.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab("invoices")}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition ${
              activeTab === "invoices"
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            <FileText size={18} /> Riwayat Penjualan (Invoice)
          </button>

          <button
            onClick={() => setActiveTab("purchases")}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition ${
              activeTab === "purchases"
                ? "bg-green-600 text-white shadow-lg"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            <ShoppingCart size={18} /> Riwayat Restock (Pembelian)
          </button>
        </div>

        {/* Tabel Data */}
        <div className="bg-white rounded-xl shadow border overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500 animate-pulse">
              Sedang memuat data...
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead
                className={`${
                  activeTab === "invoices"
                    ? "bg-blue-50 text-blue-800"
                    : "bg-green-50 text-green-800"
                } uppercase font-bold`}
              >
                <tr>
                  <th className="p-4">No. Bukti</th>
                  <th className="p-4">Tanggal</th>
                  <th className="p-4">
                    {activeTab === "invoices" ? "Pelanggan" : "Supplier"}
                  </th>
                  <th className="p-4 text-right">Total Nilai</th>
                  {activeTab === "invoices" && (
                    <th className="p-4 text-center">Status</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold">
                      {item.invoice_number || item.purchase_number}
                    </td>
                    <td className="p-4">
                      {new Date(item.transaction_date).toLocaleDateString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </td>
                    <td className="p-4">
                      {/* Mengambil nama dari relasi contacts, fallback jika null */}
                      {item.contacts?.name || "Umum / Tanpa Nama"}
                    </td>
                    <td className="p-4 text-right font-mono font-bold">
                      {formatRupiah(item.total_amount)}
                    </td>

                    {/* Kolom Status Khusus Invoice */}
                    {activeTab === "invoices" && (
                      <td className="p-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            item.status === "Paid"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    )}
                  </tr>
                ))}

                {data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      Belum ada data transaksi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
