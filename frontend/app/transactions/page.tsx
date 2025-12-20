"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  ShoppingCart,
  Eye,
  Printer,
  X,
  Edit,
  Wallet,
  CheckCircle,
} from "lucide-react";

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
  const [accounts, setAccounts] = useState<any[]>([]); // Untuk pilihan akun pembayaran
  const [loading, setLoading] = useState(false);

  // --- STATE MODAL DETAIL ---
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedInv, setSelectedInv] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // --- STATE MODAL PEMBAYARAN ---
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payData, setPayData] = useState({
    invoice_id: 0,
    invoice_number: "",
    amount: 0,
    date: new Date().toISOString().split("T")[0],
    account: "1-1100", // Default Kas
  });
  const [processingPay, setProcessingPay] = useState(false);

  // 1. FETCH DATA UTAMA
  const fetchData = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === "invoices" ? "/invoices" : "/purchases";
      const [resData, resAcc] = await Promise.all([
        api.get(endpoint),
        api.get("/accounts"), // Ambil daftar akun untuk dropdown pembayaran
      ]);
      setData(resData.data);
      // Filter akun tipe Kas/Bank (Kode aset lancar biasanya 1-1xxx)
      const cashAcc = resAcc.data.filter((a: any) =>
        a.account_code.startsWith("1-1")
      );
      setAccounts(cashAcc);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // 2. HANDLER VIEW DETAIL (Untuk Print)
  const handleViewInvoice = async (id: number) => {
    setLoadingDetail(true);
    setIsDetailOpen(true);
    try {
      const res = await api.get(`/invoices/${id}/detail`);
      setSelectedInv(res.data);
    } catch {
      alert("Gagal memuat detail invoice");
      setIsDetailOpen(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  // 3. HANDLER BUKA MODAL BAYAR
  const openPayModal = (item: any) => {
    setPayData({
      invoice_id: item.id,
      invoice_number: item.invoice_number,
      amount: item.total_amount,
      date: new Date().toISOString().split("T")[0],
      account: "1-1100", // Reset ke default
    });
    setIsPayModalOpen(true);
  };

  // 4. HANDLER SUBMIT PEMBAYARAN
  const handleSubmitPayment = async () => {
    setProcessingPay(true);
    try {
      const payload = {
        payment_date: payData.date,
        payment_account: payData.account,
        description: `Pelunasan ${payData.invoice_number}`,
      };

      await api.post(`/invoices/${payData.invoice_id}/pay`, payload);

      alert(`✅ Pembayaran Berhasil! Invoice ${payData.invoice_number} LUNAS.`);
      setIsPayModalOpen(false);
      fetchData(); // Refresh tabel biar status jadi Paid
    } catch (error: any) {
      const msg = error.response?.data?.detail || "Gagal memproses pembayaran.";
      alert(`❌ Error: ${msg}`);
    } finally {
      setProcessingPay(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-800 print:bg-white print:p-0">
      {/* HEADER (Hidden on Print) */}
      <div className="max-w-6xl mx-auto print:hidden">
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
            <p className="text-slate-500 mt-1">
              Kelola status pembayaran dan arsip transaksi.
            </p>
          </div>
        </div>

        {/* TAB SWITCHER */}
        <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm inline-flex mb-8">
          <button
            onClick={() => setActiveTab("invoices")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === "invoices"
                ? "bg-blue-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <FileText size={16} /> Penjualan (Piutang)
          </button>
          <button
            onClick={() => setActiveTab("purchases")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === "purchases"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <ShoppingCart size={16} /> Pembelian (Stok)
          </button>
        </div>

        {/* TABEL DATA */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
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
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition">
                    <td className="p-5 font-bold text-slate-700">
                      {item.invoice_number || item.purchase_number}
                    </td>
                    <td className="p-5 text-slate-500">
                      {item.transaction_date}
                    </td>
                    <td className="p-5 font-medium text-slate-700">
                      {item.contacts?.name || "Umum"}
                    </td>
                    <td className="p-5 text-right font-mono font-bold text-slate-800">
                      {formatRupiah(item.total_amount)}
                    </td>

                    {/* Status Badge */}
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

                    <td className="p-5 text-center flex justify-center gap-2">
                      {activeTab === "invoices" && (
                        <>
                          {/* TOMBOL BAYAR (Hanya muncul jika Unpaid) */}
                          {item.status === "Unpaid" && (
                            <button
                              onClick={() => openPayModal(item)}
                              className="bg-emerald-100 text-emerald-600 p-2 rounded-lg hover:bg-emerald-200 transition shadow-sm"
                              title="Terima Pembayaran (Lunasi)"
                            >
                              <Wallet size={18} />
                            </button>
                          )}

                          {/* TOMBOL EDIT */}
                          <Link
                            href={`/invoices/edit/${item.id}`}
                            className="bg-amber-100 text-amber-600 p-2 rounded-lg hover:bg-amber-200 transition"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </Link>

                          {/* TOMBOL LIHAT/PRINT */}
                          <button
                            onClick={() => handleViewInvoice(item.id)}
                            className="bg-blue-100 text-blue-600 p-2 rounded-lg hover:bg-blue-200 transition"
                            title="Lihat"
                          >
                            <Eye size={18} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- MODAL PEMBAYARAN --- */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Terima Pembayaran
                </h3>
                <p className="text-sm text-slate-500">
                  Invoice: {payData.invoice_number}
                </p>
              </div>
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="bg-slate-100 p-2 rounded-full hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center mb-6">
              <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider">
                Total Tagihan
              </p>
              <p className="text-3xl font-black text-emerald-700">
                {formatRupiah(payData.amount)}
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-sm font-bold text-slate-600 mb-1">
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
                <label className="block text-sm font-bold text-slate-600 mb-1">
                  Masuk ke Akun (Debit)
                </label>
                <select
                  className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                  value={payData.account}
                  onChange={(e) =>
                    setPayData({ ...payData, account: e.target.value })
                  }
                >
                  {/* PERBAIKAN: Gunakan account_code sebagai Key agar unik */}
                  {accounts.map((acc) => (
                    <option key={acc.account_code} value={acc.account_code}>
                      {acc.account_code} - {acc.account_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleSubmitPayment}
              disabled={processingPay}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-200 transition flex justify-center items-center gap-2 disabled:opacity-50"
            >
              {processingPay ? "Memproses..." : "Konfirmasi Lunas"}
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL VIEW INVOICE (Untuk Print) --- */}
      {isDetailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:p-0 print:bg-white print:absolute print:inset-0">
          <div className="bg-white w-full max-w-[210mm] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:w-full print:max-w-none">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 print:hidden">
              <h3 className="font-bold text-slate-700">Preview Invoice</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700"
                >
                  <Printer size={16} /> Cetak
                </button>
                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="bg-slate-200 text-slate-600 p-2 rounded-lg hover:bg-slate-300"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content Invoice */}
            <div className="p-8 overflow-y-auto print:overflow-visible print:p-0">
              {loadingDetail ? (
                <div className="text-center py-10">Memuat data...</div>
              ) : selectedInv ? (
                <div className="print:p-0">
                  <div className="flex justify-between items-start mb-6 border-b-2 border-slate-800 pb-6">
                    <div className="w-[55%]">
                      <h2 className="text-2xl font-bold text-slate-900 print:text-black">
                        Lobster Food Supply
                      </h2>
                      <p className="text-sm text-slate-600 print:text-black">
                        Jl. Gudang Sentral No. 88, Jakarta
                      </p>
                    </div>
                    <div className="w-[40%] text-right">
                      <h1 className="text-4xl font-black text-slate-200 print:text-slate-400">
                        INVOICE
                      </h1>
                      <p className="font-bold text-lg text-black">
                        {selectedInv.header.invoice_number}
                      </p>
                      <p className="text-sm">
                        {selectedInv.header.transaction_date}
                      </p>
                    </div>
                  </div>

                  {/* DETAIL ITEM */}
                  <table className="w-full text-left border-collapse mb-8">
                    <thead className="border-b-2 border-slate-800">
                      <tr>
                        <th className="py-2 text-sm font-bold uppercase">
                          Deskripsi
                        </th>
                        <th className="py-2 text-center text-sm font-bold uppercase">
                          Qty
                        </th>
                        <th className="py-2 text-right text-sm font-bold uppercase">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInv.items.map((item: any, idx: number) => (
                        <tr
                          key={item.id || idx}
                          className="border-b border-slate-100"
                        >
                          <td className="py-2 text-sm">
                            {item.product_name_snapshot || item.products?.name}
                          </td>
                          <td className="py-2 text-center text-sm">
                            {item.quantity} {item.product_unit_snapshot}
                          </td>
                          <td className="py-2 text-right text-sm font-bold">
                            {formatRupiah(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="flex justify-end border-t-2 border-slate-800 pt-4">
                    <div>
                      <span className="text-lg font-bold uppercase mr-4">
                        Total
                      </span>
                      <span className="text-xl font-black">
                        {formatRupiah(selectedInv.header.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* STYLE PRINT */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm;
          }
          body {
            background-color: white;
            color: black;
          }
          nav,
          button,
          .btn-primary {
            display: none !important;
          }
          .max-w-6xl {
            max-width: none !important;
            width: 100% !important;
            margin: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
