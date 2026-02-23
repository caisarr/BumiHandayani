"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  History,
  Search,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  CalendarDays,
  Pencil,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Pagination from "@/components/Pagination";

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

interface Invoice {
  id: number;
  invoice_number: string;
  transaction_date: string;
  invoice_category?: string; // TAMBAHAN KATEGORI
  total_amount: number;
  total_profit?: number;
  status: string;
  contacts?: {
    name: string;
  };
}

const ITEMS_PER_PAGE = 20;

const toLocalISOString = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
};

export default function TransactionsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [filterMode, setFilterMode] = useState<"daily" | "range">("daily");
  const [currentDate, setCurrentDate] = useState(toLocalISOString(new Date()));
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return toLocalISOString(d);
  });
  const [endDate, setEndDate] = useState(toLocalISOString(new Date()));

  useEffect(() => {
    fetchData();
  }, [currentDate, filterMode, startDate, endDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      let finalStart = startDate;
      let finalEnd = endDate;

      if (filterMode === "daily") {
        finalStart = currentDate;
        finalEnd = currentDate;
      }

      const res = await api.get(`/invoices`, {
        params: {
          limit: 2000,
          start_date: finalStart,
          end_date: finalEnd,
          _t: timestamp,
        },
      });
      setInvoices(res.data);
    } catch (error) {
      console.error("Gagal mengambil data transaksi:", error);
      toast.error("Gagal memuat transaksi");
    } finally {
      setLoading(false);
    }
  };

  const changeDay = (days: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + days);
    setCurrentDate(toLocalISOString(d));
  };

  const filteredInvoices = invoices.filter((inv) => {
    const query = searchQuery.toLowerCase();
    const invNo = inv.invoice_number.toLowerCase();
    const contactName = inv.contacts?.name?.toLowerCase() || "";
    return invNo.includes(query) || contactName.includes(query);
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterMode, currentDate]);

  const totalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE);
  const paginatedInvoices = filteredInvoices.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // --- LOGIKA PEMISAHAN OMZET ---
  const summary = filteredInvoices.reduce(
    (acc, curr) => {
      acc.count += 1;
      acc.profit += curr.total_profit || 0;
      if (curr.invoice_category === "OPERASIONAL") {
        acc.operasional += curr.total_amount;
      } else {
        acc.bahanBaku += curr.total_amount;
      }
      return acc;
    },
    { bahanBaku: 0, operasional: 0, profit: 0, count: 0 },
  );

  const handleDelete = async (id: number, invoiceNumber: string) => {
    if (
      !confirm(`Hapus Invoice ${invoiceNumber}? Data tidak bisa dikembalikan.`)
    )
      return;

    setIsDeleting(true);
    const toastId = toast.loading("Menghapus invoice...");

    try {
      await api.delete(`/invoices/${id}`);
      setInvoices((prev) => prev.filter((inv) => inv.id !== id));
      toast.success("Invoice berhasil dihapus.", { id: toastId });
    } catch (error) {
      console.error("Gagal menghapus:", error);
      toast.error("Gagal menghapus invoice.", { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
          <Link
            href="/"
            className="bg-white p-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition text-slate-500"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
              <History className="text-blue-600" /> Riwayat Transaksi
            </h1>
            <p className="text-slate-500 text-xs md:text-sm">
              Daftar seluruh invoice yang telah dibuat.
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Cari No. Invoice atau Nama Pelanggan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
              />
              <Search
                size={18}
                className="absolute left-3 top-2.5 text-slate-400"
              />
            </div>

            <div className="bg-slate-100 p-1 rounded-lg flex shrink-0">
              <button
                onClick={() => setFilterMode("daily")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
                  filterMode === "daily"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Harian
              </button>
              <button
                onClick={() => setFilterMode("range")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
                  filterMode === "range"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Rentang
              </button>
            </div>
          </div>

          <div>
            {filterMode === "daily" ? (
              <div className="flex items-center gap-2 w-full md:w-auto">
                <button
                  onClick={() => changeDay(-1)}
                  className="p-2 hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="relative flex-1 md:flex-none">
                  <input
                    type="date"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                    className="w-full md:w-48 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3 top-2.5 text-slate-400"
                  />
                </div>
                <button
                  onClick={() => changeDay(1)}
                  className="p-2 hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-sm outline-none"
                  />
                  <span className="text-slate-300">-</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-sm outline-none"
                  />
                </div>
                <button
                  onClick={fetchData}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Filter size={16} /> Terapkan
                </button>
              </div>
            )}
          </div>
        </div>

        {/* --- SUMMARY CARD DENGAN PEMISAHAN KATEGORI --- */}
        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <p className="text-[10px] uppercase font-bold text-slate-400">
                Total Transaksi
              </p>
              <p className="text-lg font-black text-slate-700">
                {summary.count}
              </p>
            </div>
            <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
              <p className="text-[10px] uppercase font-bold text-indigo-500">
                Bahan Baku
              </p>
              <p className="text-lg font-black text-indigo-700">
                {formatRupiah(summary.bahanBaku)}
              </p>
            </div>
            <div className="bg-rose-50 p-3 rounded-xl border border-rose-100">
              <p className="text-[10px] uppercase font-bold text-rose-500">
                Operasional
              </p>
              <p className="text-lg font-black text-rose-700">
                {formatRupiah(summary.operasional)}
              </p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
              <p className="text-[10px] uppercase font-bold text-emerald-500">
                Total Profit
              </p>
              <p className="text-lg font-black text-emerald-700">
                {formatRupiah(summary.profit)}
              </p>
            </div>
          </div>
        )}

        {loading || isDeleting ? (
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="hidden md:block">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex gap-4 border-b border-slate-50 py-4 items-center"
                >
                  <Skeleton width={120} height={20} />
                  <Skeleton width={100} height={20} />
                  <Skeleton width={150} height={20} />
                  <div className="ml-auto flex gap-4">
                    <Skeleton width={80} height={20} />
                    <Skeleton width={80} height={20} />
                  </div>
                </div>
              ))}
            </div>
            <div className="md:hidden space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} height={150} className="rounded-xl" />
              ))}
            </div>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-slate-200 text-slate-400">
            <CalendarDays className="mx-auto mb-3 opacity-20" size={48} />
            <p>Tidak ada transaksi ditemukan.</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 text-xs uppercase">
                  <tr>
                    <th className="p-4">Invoice</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Tanggal</th>
                    <th className="p-4">Pelanggan</th>
                    <th className="p-4 text-right">Total</th>
                    <th className="p-4 text-right text-emerald-600">Profit</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="even:bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <td className="p-4 font-medium text-blue-600">
                        <Link
                          href={`/invoices/view/${inv.id}`}
                          className="hover:underline"
                        >
                          {inv.invoice_number}
                        </Link>
                      </td>
                      <td className="p-4">
                        {inv.invoice_category === "OPERASIONAL" ? (
                          <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-1 rounded">
                            OPS
                          </span>
                        ) : (
                          <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-1 rounded">
                            BAHAN
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-slate-600">
                        {inv.transaction_date}
                      </td>
                      <td className="p-4 text-slate-700 font-medium">
                        {inv.contacts?.name || "-"}
                      </td>
                      <td className="p-4 text-right font-mono text-slate-700">
                        {formatRupiah(inv.total_amount)}
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-emerald-600 bg-emerald-50/30">
                        {inv.total_profit
                          ? formatRupiah(inv.total_profit)
                          : "-"}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/invoices/view/${inv.id}`}
                            className="text-slate-400 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 p-2 rounded-lg transition"
                            title="Lihat Detail"
                          >
                            <FileText size={18} />
                          </Link>
                          <Link
                            href={`/invoices/edit/${inv.id}`}
                            className="text-slate-400 hover:text-amber-600 bg-slate-100 hover:bg-amber-50 p-2 rounded-lg transition"
                            title="Revisi Invoice"
                          >
                            <Pencil size={18} />
                          </Link>
                          <button
                            onClick={() =>
                              handleDelete(inv.id, inv.invoice_number)
                            }
                            className="text-slate-400 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 p-2 rounded-lg transition"
                            title="Hapus Invoice"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-200">
              {paginatedInvoices.map((inv) => (
                <div key={inv.id} className="block p-4 active:bg-slate-50">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-blue-600 text-sm block">
                        {inv.invoice_number}
                      </span>
                      <span className="text-xs text-slate-500">
                        {inv.transaction_date}
                      </span>
                    </div>
                    {inv.invoice_category === "OPERASIONAL" ? (
                      <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-1 rounded">
                        OPS
                      </span>
                    ) : (
                      <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-1 rounded">
                        BAHAN
                      </span>
                    )}
                  </div>
                  <div className="mb-3">
                    <p className="text-sm font-medium text-slate-800">
                      {inv.contacts?.name || "Tanpa Nama"}
                    </p>
                  </div>
                  <div className="flex justify-between items-end border-t border-slate-100 pt-2 mb-3">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">
                        Total
                      </p>
                      <p className="font-bold text-slate-800">
                        {formatRupiah(inv.total_amount)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-emerald-500 uppercase font-bold">
                        Profit
                      </p>
                      <p className="font-bold text-emerald-600">
                        {inv.total_profit
                          ? formatRupiah(inv.total_profit)
                          : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/invoices/view/${inv.id}`}
                      className="flex-1 bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <FileText size={16} /> Detail
                    </Link>
                    <Link
                      href={`/invoices/edit/${inv.id}`}
                      className="flex-1 bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-600 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <Pencil size={16} /> Revisi
                    </Link>
                    <button
                      onClick={() => handleDelete(inv.id, inv.invoice_number)}
                      className="flex-1 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <Trash2 size={16} /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredInvoices.length}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
