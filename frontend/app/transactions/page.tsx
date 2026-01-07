"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  ShoppingCart,
  Eye,
  Edit,
  Wallet,
  CheckCircle,
  Loader2,
  Trash2, // <--- Pastikan ini ada
  Search,
} from "lucide-react";

// Helper format Rupiah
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
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true); // Default true
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Payment States
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payData, setPayData] = useState({
    invoice_id: 0,
    invoice_number: "",
    amount: 0,
    date: new Date().toISOString().split("T")[0],
    account: "1-1100",
  });
  const [processingPay, setProcessingPay] = useState(false);

  // --- 1. FETCH DATA (ANTI-CACHE) ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime(); // Anti-cache
      const endpoint = activeTab === "invoices" ? "/invoices" : "/purchases";

      const [resData, resAcc] = await Promise.all([
        api.get(`${endpoint}?limit=100&_t=${timestamp}`),
        api.get(`/accounts?_t=${timestamp}`),
      ]);
      setData(resData.data);
      setAccounts(
        resAcc.data.filter((a: any) => a.account_code.startsWith("1-1"))
      );
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearchQuery(""); // Reset pencarian saat ganti tab
    fetchData();
  }, [activeTab]);

  // --- 2. HANDLERS ---
  const openPayModal = (item: any) => {
    setPayData({
      invoice_id: item.id,
      invoice_number: item.invoice_number,
      amount: item.total_amount,
      date: new Date().toISOString().split("T")[0],
      account: "1-1100",
    });
    setIsPayModalOpen(true);
  };

  const handleSubmitPayment = async () => {
    setProcessingPay(true);
    try {
      await api.post(`/invoices/${payData.invoice_id}/pay`, {
        payment_date: payData.date,
        payment_account: payData.account,
      });
      alert("✅ Pembayaran Berhasil!");
      setIsPayModalOpen(false);
      fetchData(); // Refresh data
    } catch (error: any) {
      alert(
        `❌ Error: ${
          error.response?.data?.detail || "Gagal memproses pembayaran"
        }`
      );
    } finally {
      setProcessingPay(false);
    }
  };
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "⚠️ PERINGATAN: Apakah Anda yakin ingin menghapus invoice ini secara permanen? Data yang dihapus tidak bisa dikembalikan."
      )
    ) {
      return;
    }

    try {
      setLoading(true); // Tampilkan loading sebentar
      await api.delete(`/invoices/${id}`);
      alert("✅ Invoice berhasil dihapus!");
      fetchData(); // Refresh tabel
    } catch (error: any) {
      alert(
        `❌ Gagal menghapus: ${error.response?.data?.detail || "Error sistem"}`
      );
      setLoading(false); // Kembalikan loading ke false jika gagal
    }
  };

  // Filter Data berdasarkan Search Query
  const filteredData = data.filter((item) => {
    const query = searchQuery.toLowerCase();
    const docNumber = (
      item.invoice_number ||
      item.purchase_number ||
      ""
    ).toLowerCase();
    const contactName = (item.contacts?.name || "").toLowerCase();
    const date = (item.transaction_date || "").toLowerCase();

    return (
      docNumber.includes(query) ||
      contactName.includes(query) ||
      date.includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-10">
          <Link
            href="/"
            className="self-start bg-white p-3 rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition text-slate-600"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Riwayat Transaksi
            </h1>
          </div>
        </div>

        {/* CONTROLS: TABS & SEARCH */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
          {/* TABS SWITCHER */}
          <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm inline-flex">
            <button
              onClick={() => setActiveTab("invoices")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "invoices"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <FileText size={16} /> Penjualan
            </button>
            <button
              onClick={() => setActiveTab("purchases")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "purchases"
                  ? "bg-emerald-600 text-white shadow-md"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <ShoppingCart size={16} /> Pembelian
            </button>
          </div>

          {/* SEARCH INPUT */}
          <div className="relative w-full md:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="text-slate-400" size={18} />
            </div>
            <input
              type="text"
              placeholder="Cari No. Bukti, Nama..."
              className="pl-10 pr-4 py-2.5 w-full rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition bg-white shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden min-h-[300px]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-5 font-bold text-slate-600">No. Bukti</th>
                  <th className="p-5 font-bold text-slate-600">Tanggal</th>
                  <th className="p-5 font-bold text-slate-600">
                    Pihak Terkait
                  </th>
                  <th className="p-5 font-bold text-slate-600 text-right">
                    Total
                  </th>
                  <th className="p-5 font-bold text-slate-600 text-center">
                    Status
                  </th>
                  <th className="p-5 font-bold text-slate-600 text-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-20 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center animate-pulse">
                        <Loader2
                          size={40}
                          className="animate-spin mb-4 text-blue-500"
                        />
                        <p>Memuat riwayat transaksi...</p>
                      </div>
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-20 text-center text-slate-400">
                      Belum ada transaksi.
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-20 text-center text-slate-400">
                      Tidak ada data yang cocok dengan pencarian "{searchQuery}
                      ".
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-blue-50/30 transition"
                    >
                      <td className="p-5 font-bold text-slate-700">
                        {item.invoice_number || item.purchase_number}
                      </td>
                      <td className="p-5 text-slate-500">
                        {item.transaction_date}
                      </td>
                      <td className="p-5 font-medium text-slate-700">
                        {item.contacts?.name ||
                          (activeTab === "purchases"
                            ? "Tanpa Supplier"
                            : "Umum")}
                      </td>
                      <td className="p-5 text-right font-mono font-bold text-slate-800">
                        {formatRupiah(item.total_amount)}
                      </td>
                      <td className="p-5 text-center">
                        {activeTab === "invoices" ? (
                          item.status === "Paid" ? (
                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1">
                              <CheckCircle size={12} /> Lunas
                            </span>
                          ) : (
                            <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-xs font-bold">
                              Belum Bayar
                            </span>
                          )
                        ) : (
                          <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">
                            Selesai
                          </span>
                        )}
                      </td>

                      {/* --- KOLOM AKSI --- */}
                      <td className="p-5 text-center flex justify-center gap-2">
                        {activeTab === "invoices" && (
                          <>
                            {item.status === "Unpaid" && (
                              <button
                                onClick={() => openPayModal(item)}
                                className="bg-emerald-100 text-emerald-600 p-2 rounded-lg hover:bg-emerald-200 transition shadow-sm"
                                title="Terima Pembayaran"
                              >
                                <Wallet size={18} />
                              </button>
                            )}

                            <Link
                              href={`/invoices/edit/${item.id}`}
                              className="bg-amber-100 text-amber-600 p-2 rounded-lg hover:bg-amber-200 transition"
                              title="Edit Invoice"
                            >
                              <Edit size={18} />
                            </Link>

                            <Link
                              href={`/invoices/view/${item.id}`}
                              className="bg-blue-100 text-blue-600 p-2 rounded-lg hover:bg-blue-200 transition"
                              title="Lihat & Cetak Invoice"
                            >
                              <Eye size={18} />
                            </Link>

                            {/* --- TOMBOL DELETE BARU --- */}
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="bg-rose-100 text-rose-600 p-2 rounded-lg hover:bg-rose-200 transition"
                              title="Hapus Invoice"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PAYMENT MODAL (SAMA SEPERTI SEBELUMNYA) */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-6">
              Terima Pembayaran
            </h3>
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center mb-6">
              <p className="text-sm text-emerald-600 font-bold mb-1">
                Total Tagihan
              </p>
              <p className="text-3xl font-black text-emerald-700">
                {formatRupiah(payData.amount)}
              </p>
            </div>
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">
                  Tanggal Bayar
                </label>
                <input
                  type="date"
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={payData.date}
                  onChange={(e) =>
                    setPayData({ ...payData, date: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">
                  Masuk ke Akun
                </label>
                <select
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={payData.account}
                  onChange={(e) =>
                    setPayData({ ...payData, account: e.target.value })
                  }
                >
                  {accounts.map((acc) => (
                    <option key={acc.account_code} value={acc.account_code}>
                      {acc.account_code} - {acc.account_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleSubmitPayment}
                disabled={processingPay}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-200 disabled:opacity-50"
              >
                {processingPay ? "Memproses..." : "Konfirmasi Lunas"}
              </button>
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="w-full text-slate-500 font-bold py-3 hover:bg-slate-100 rounded-xl transition"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
