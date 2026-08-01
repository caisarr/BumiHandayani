"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  CheckCircle,
  XCircle,
} from "lucide-react";

import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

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
  invoice_category?: string;
  due_date?: string;
  source?: string;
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

  const {
    data: invoices = [],
    isLoading: loading,
    refetch: fetchData,
  } = useQuery({
    queryKey: ["transactions", currentDate, filterMode, startDate, endDate],
    queryFn: async () => {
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
        },
      });
      return res.data as Invoice[];
    },
  });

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

  const summary = filteredInvoices.reduce(
    (acc, curr) => {
      acc.count += 1;
      acc.profit += curr.total_profit || 0;
      if (curr.invoice_category === "OPERASIONAL") {
        acc.operasional += curr.total_amount;
      } else if (curr.invoice_category === "SUSU") {
        acc.susu += curr.total_amount;
      } else {
        acc.bahanBaku += curr.total_amount;
      }
      if (curr.status === "Unpaid") {
        acc.piutang += curr.total_amount;
      }
      if (curr.status === "Unpaid" && curr.due_date && new Date(curr.due_date) < new Date()) {
        acc.overdue += curr.total_amount;
      }
      return acc;
    },
    { bahanBaku: 0, operasional: 0, susu: 0, profit: 0, count: 0, piutang: 0, overdue: 0 },
  );

  const handleToggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "Paid" ? "Unpaid" : "Paid";
    try {
      await api.put(`/invoices/${id}/status`, { status: newStatus });
      fetchData();
      toast.success(`Status diubah menjadi ${newStatus}`);
    } catch (error) {
      toast.error("Gagal mengubah status");
    }
  };

  const handleDelete = async (id: number, invoiceNumber: string) => {
    if (
      !confirm(`Hapus Invoice ${invoiceNumber}? Data tidak bisa dikembalikan.`)
    )
      return;

    setIsDeleting(true);
    const toastId = toast.loading("Menghapus invoice...");

    try {
      await api.delete(`/invoices/${id}`);
      fetchData(); // Trigger React Query refetch
      toast.success("Invoice berhasil dihapus.", { id: toastId });
    } catch (error) {
      console.error("Gagal menghapus:", error);
      toast.error("Gagal menghapus invoice.", { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* ─── HEADER ─── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
          <Link
            href="/"
            className="glass p-2 rounded-xl text-slate-500 hover:text-indigo-600 transition-all shadow-sm flex-shrink-0"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2">
              <History className="text-indigo-500" size={24} />
              Riwayat Transaksi
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">Seluruh invoice & data penjualan.</p>
          </div>
        </div>

        {/* ─── FILTER BAR ─── */}
        <div className="glass-panel p-4 rounded-2xl mb-4 space-y-3">
          <div className="flex flex-col md:flex-row flex-wrap gap-3">
            <div className="relative flex-1">
              <Input
                type="text"
                placeholder="Cari No. Invoice atau Nama Pelanggan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 bg-slate-50 border-slate-200 text-sm"
              />
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="bg-slate-100 p-1 rounded-xl flex shrink-0">
              <Button
                variant="ghost"
                onClick={() => setFilterMode("daily")}
                className={`px-5 text-sm font-bold rounded-lg transition-all ${filterMode === "daily" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
              >
                Harian
              </Button>
              <Button
                variant="ghost"
                onClick={() => setFilterMode("range")}
                className={`px-5 text-sm font-bold rounded-lg transition-all ${filterMode === "range" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
              >
                Rentang
              </Button>
            </div>
          </div>

          <div>
            {filterMode === "daily" ? (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => changeDay(-1)} className="h-10 w-10 rounded-xl">
                  <ChevronLeft size={18} />
                </Button>
                <div className="relative">
                  <Input
                    type="date"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                    className="w-48 pl-9 bg-slate-50 border-slate-200 font-bold text-slate-700"
                  />
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400" />
                </div>
                <Button variant="outline" size="icon" onClick={() => changeDay(1)} className="h-10 w-10 rounded-xl">
                  <ChevronRight size={18} />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3">
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="border-0 bg-transparent shadow-none font-medium"
                  />
                  <span className="text-slate-300">→</span>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="border-0 bg-transparent shadow-none font-medium"
                  />
                </div>
                <Button onClick={() => fetchData()} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-2 rounded-xl">
                  <Filter size={15} /> Terapkan
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* ─── SUMMARY STAT CHIPS ─── */}
        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-7 gap-3 mb-4">
            <div className="glass-panel rounded-2xl p-4">
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Transaksi</p>
              <p className="text-2xl font-black text-slate-800 mt-1">{summary.count}</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Bahan Baku</p>
              <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(summary.bahanBaku)}</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-400 to-blue-500 text-white shadow-lg shadow-blue-500/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Susu</p>
              <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(summary.susu)}</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Operasional</p>
              <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(summary.operasional)}</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Total Profit</p>
              <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(summary.profit)}</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Piutang / Unpaid</p>
              <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(summary.piutang)}</p>
            </div>
            <div className="rounded-2xl p-4 bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-500/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Jatuh Tempo</p>
              <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(summary.overdue)}</p>
            </div>
          </div>
        )}

        {loading || isDeleting ? (
          <div className="glass-panel rounded-2xl p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-4 border-b border-slate-50 py-4 items-center">
                <Skeleton className="w-[120px] h-5" />
                <Skeleton className="w-[100px] h-5" />
                <Skeleton className="w-[150px] h-5" />
                <div className="ml-auto flex gap-4">
                  <Skeleton className="w-[80px] h-5" />
                  <Skeleton className="w-[80px] h-5" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="text-center py-24 glass-panel rounded-3xl text-slate-400">
            <CalendarDays className="mx-auto mb-4 opacity-10" size={56} />
            <p className="font-semibold text-slate-500">Tidak ada transaksi ditemukan.</p>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl overflow-hidden min-h-[500px] flex flex-col">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left min-w-[750px] table-premium">
                <thead>
                  <tr className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <th className="p-4 pl-5">Invoice</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Tanggal</th>
                    <th className="p-4">Jatuh Tempo</th>
                    <th className="p-4">Pelanggan</th>
                    <th className="p-4 text-right">Total</th>
                    <th className="p-4 text-right">Profit</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className={`hover:bg-indigo-50/50 transition-colors border-b border-slate-100 last:border-0 ${
                        inv.status === "Unpaid" && inv.due_date && new Date(inv.due_date) < new Date()
                          ? "bg-red-50/40"
                          : ""
                      }`}
                    >
                      <td className="p-4 pl-5 font-bold text-indigo-600">
                        <Link href={`/invoices/view/${inv.id}`} className="hover:underline">
                          {inv.invoice_number}
                        </Link>
                        {inv.source === "SURAT_JALAN" && (
                          <span className="ml-1.5 text-[9px] bg-orange-100 text-orange-600 font-black px-1.5 py-0.5 rounded align-middle">SJ</span>
                        )}
                      </td>
                      <td className="p-4">
                        {inv.invoice_category === "OPERASIONAL" ? (
                          <span className="badge badge-rose text-[10px] mr-1">OPS</span>
                        ) : inv.invoice_category === "SUSU" ? (
                          <span className="badge badge-blue text-[10px] mr-1">SUSU</span>
                        ) : (
                          <span className="badge badge-indigo text-[10px] mr-1">BAHAN</span>
                        )}
                        {inv.status === "Paid" ? (
                          <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded">LUNAS</span>
                        ) : (
                          <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-1 rounded">PIUTANG</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-600">
                        {inv.transaction_date}
                      </td>
                      <td className="p-4">
                        {inv.due_date ? (
                          <span className={`text-sm font-bold ${
                            inv.status === "Unpaid" && new Date(inv.due_date) < new Date()
                              ? "text-red-600"
                              : "text-slate-600"
                          }`}>
                            {inv.due_date}
                            {inv.status === "Unpaid" && new Date(inv.due_date) < new Date() && (
                              <span className="ml-1 text-[9px] bg-red-100 text-red-600 font-black px-1.5 py-0.5 rounded">LEWAT</span>
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-700 font-medium">
                        {inv.contacts?.name || "-"}
                      </td>
                      <td className="p-4 text-right font-mono text-slate-700">
                        {formatRupiah(inv.total_amount)}
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-emerald-600">
                        {inv.total_profit ? formatRupiah(inv.total_profit) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleToggleStatus(inv.id, inv.status)}
                            className={`p-2 rounded-lg transition ${inv.status === "Paid" ? "text-emerald-500 hover:text-emerald-700 bg-emerald-50" : "text-amber-500 hover:text-amber-700 bg-amber-50"}`}
                            title={inv.status === "Paid" ? "Tandai Belum Lunas" : "Tandai Lunas"}
                          >
                            {inv.status === "Paid" ? <CheckCircle size={18} /> : <XCircle size={18} />}
                          </button>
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

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {paginatedInvoices.map((inv) => (
                <div key={inv.id} className="p-4 hover:bg-indigo-50/30 transition-colors">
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
                    ) : inv.invoice_category === "SUSU" ? (
                      <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded">
                        SUSU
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
