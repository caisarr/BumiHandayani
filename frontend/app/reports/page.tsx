"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Download,
  Search,
  FileText,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Trash2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface ReportRow {
  Deskripsi: string;
  Jumlah: number | null;
  Level?: number;
  Type?: string;
  Bold?: boolean;
}

interface JournalRow {
  journal_id: number;
  transaction_date: string;
  invoice_number: string;
  description_entry: string;
  account_code: string;
  account_name: string;
  debit_amount: number;
  credit_amount: number;
}

interface ReportData {
  IS: ReportRow[];
  BS: ReportRow[];
  BS_Periodic: ReportRow[]; // Tambahan baru
  CF: ReportRow[];
  Journal: JournalRow[];
}

// --- HELPER: TIMEZONE FIX ---
const toLocalISOString = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000; // offset dalam milidetik
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
};

export default function ReportsPage() {
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // --- STATE FILTER TANGGAL (FIXED) ---
  const [filterMode, setFilterMode] = useState<"daily" | "range">("daily");
  
  // --- STATE UNTUK TOGGLE NERACA ---
  const [bsMode, setBsMode] = useState<"standard" | "periodic">("standard");

  // Gunakan toLocalISOString agar tidak mundur 1 hari
  const [currentDate, setCurrentDate] = useState(toLocalISOString(new Date()));

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Tanggal 1 bulan ini
    return toLocalISOString(d);
  });

  const [endDate, setEndDate] = useState(toLocalISOString(new Date()));

  const [reportData, setReportData] = useState<ReportData>({
    IS: [],
    BS: [],
    BS_Periodic: [], // Inisialisasi tambahan baru
    CF: [],
    Journal: [],
  });

  const [activeTab, setActiveTab] = useState<"IS" | "BS" | "CF" | "JOURNAL">(
    "IS",
  );

  // --- HELPER LOGIC ---
  const getFilterParams = () => {
    if (filterMode === "daily") {
      return { start: currentDate, end: currentDate };
    }
    return { start: startDate, end: endDate };
  };

  const changeDay = (days: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + days);
    setCurrentDate(toLocalISOString(d));
  };

  // --- FETCH DATA ---
  const fetchReports = async () => {
    setLoading(true);
    const { start, end } = getFilterParams();

    try {
      const res = await api.get("/reports/view", {
        params: { start_date: start, end_date: end },
      });
      const data = res.data || { IS: [], BS: [], BS_Periodic: [], CF: [], Journal: [] };
      setReportData({
        IS: Array.isArray(data.IS) ? data.IS : [],
        BS: Array.isArray(data.BS) ? data.BS : [],
        BS_Periodic: Array.isArray(data.BS_Periodic) ? data.BS_Periodic : [], // Map data tambahan
        CF: Array.isArray(data.CF) ? data.CF : [],
        Journal: Array.isArray(data.Journal) ? data.Journal : [],
      });
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat data laporan.");
    } finally {
      setLoading(false);
    }
  };

  // --- DELETE JOURNAL ---
  const handleDeleteJournal = async (journalId: number) => {
    if (!confirm("Hapus transaksi jurnal ini permanen?")) return;

    setDeletingId(journalId);
    const toastId = toast.loading("Menghapus jurnal...");

    try {
      await api.delete(`/journal-entries/${journalId}`);

      setReportData((prev) => ({
        ...prev,
        Journal: prev.Journal.filter((row) => row.journal_id !== journalId),
      }));
      toast.success("Transaksi berhasil dihapus!", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Gagal menghapus jurnal.", { id: toastId });
    } finally {
      setDeletingId(null);
    }
  };

  // --- EFFECT: AUTO FETCH SAAT TANGGAL BERUBAH ---
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 300); // Debounce agar tidak spam request
    return () => clearTimeout(timer);
  }, [filterMode, currentDate, startDate, endDate]);

  const downloadExcel = async () => {
    const { start, end } = getFilterParams();
    const toastId = toast.loading("Menyiapkan Excel...");
    try {
      const response = await api.get("/reports/download", {
        params: { start_date: start, end_date: end },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Laporan_${start}_${end}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Download berhasil!", { id: toastId });
    } catch (error) {
      toast.error("Gagal download Excel.", { id: toastId });
    }
  };

  const formatMoney = (val: number | null | undefined) => {
    if (val === null || val === undefined) return "";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);
  };

  // --- COMPONENT: SKELETON TABLE ---
  const TableSkeleton = () => (
    <div className="p-4 space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex gap-4 items-center border-b border-slate-100 pb-3"
        >
          <Skeleton className="w-[300px] h-[20px]" />
          <div className="flex-1 text-right">
            <Skeleton className="w-[150px] h-[20px]" />
          </div>
        </div>
      ))}
    </div>
  );

  // --- RENDER FINANCIAL REPORTS ---
  const renderFinancialTable = (rows: ReportRow[]) => {
    if (loading) return <TableSkeleton />;
    if (!rows || rows.length === 0) return <EmptyState />;

    return (
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase sticky top-0 z-10 backdrop-blur-sm bg-slate-50/90">
          <tr>
            <th className="p-4 w-[70%]">Keterangan Akun</th>
            <th className="p-4 w-[30%] text-right">Jumlah (IDR)</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {rows.map((row, idx) => {
            if (row.Type === "spacer")
              return <tr key={idx} className="h-6"></tr>;

            const paddingLeft =
              row.Level === 0 ? "pl-4" : row.Level === 1 ? "pl-8" : "pl-12";
            let textStyle = "text-slate-600";
            let rowBg =
              "even:bg-slate-50 hover:bg-slate-100 transition-colors duration-150";
            let borderStyle = "border-b border-slate-50";

            if (row.Type === "header") {
              textStyle = "font-bold text-slate-900 uppercase tracking-wide";
              rowBg = "bg-slate-100";
              borderStyle = "border-b border-slate-200";
            } else if (row.Type === "sub_header") {
              textStyle = "font-bold text-slate-800";
              rowBg = "bg-slate-50/50";
            } else if (row.Type === "total") {
              textStyle = "font-bold text-slate-900";
              borderStyle =
                "border-t border-slate-300 border-b border-slate-100";
              rowBg = "bg-white";
            } else if (row.Type === "grand_total") {
              textStyle = "font-extrabold text-blue-700 text-base";
              rowBg = "bg-blue-50 hover:bg-blue-100";
              borderStyle = "border-t-2 border-blue-200 border-b-2";
            }

            return (
              <tr key={idx} className={`${rowBg} ${borderStyle}`}>
                <td className={`p-3 ${paddingLeft} ${textStyle}`}>
                  {row.Deskripsi}
                </td>
                <td
                  className={`p-3 text-right ${textStyle} font-mono tracking-tight`}
                >
                  {row.Jumlah !== null ? formatMoney(row.Jumlah) : ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  // --- RENDER JOURNAL LIST ---
  const renderJournalList = (rows: JournalRow[]) => {
    if (loading)
      return (
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[200px] w-full rounded-2xl" />
          ))}
        </div>
      );
    if (!rows || rows.length === 0) return <EmptyState />;

    const groupedData: { [key: number]: JournalRow[] } = {};
    rows.forEach((row) => {
      if (!groupedData[row.journal_id]) {
        groupedData[row.journal_id] = [];
      }
      groupedData[row.journal_id].push(row);
    });

    return (
      <div className="bg-slate-50/50 p-4 space-y-4">
        {Object.keys(groupedData).map((jidStr) => {
          const jid = parseInt(jidStr);
          const items = groupedData[jid];
          const headerInfo = items[0];
          const totalDebit = items.reduce((sum, i) => sum + i.debit_amount, 0);
          const totalCredit = items.reduce(
            (sum, i) => sum + i.credit_amount,
            0,
          );
          const isBalanced = Math.abs(totalDebit - totalCredit) < 1;

          return (
            <div
              key={jid}
              className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
            >
              {/* Card Header */}
              <div className="bg-slate-50 px-4 py-3 flex justify-between items-center border-b border-slate-100">
                <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                    #{jid}
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    {headerInfo.transaction_date}
                  </span>
                  <div className="flex items-center gap-2 md:border-l md:border-slate-300 md:pl-4">
                    <span className="text-sm text-slate-600 font-medium">
                      {headerInfo.description_entry}
                    </span>
                    {headerInfo.invoice_number &&
                      headerInfo.invoice_number !== "-" && (
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100 font-bold">
                          Ref: {headerInfo.invoice_number}
                        </span>
                      )}
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteJournal(jid)}
                  disabled={deletingId === jid}
                  className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Hapus Jurnal"
                >
                  {deletingId === jid ? (
                    <RefreshCw
                      className="animate-spin text-red-500"
                      size={18}
                    />
                  ) : (
                    <Trash2 size={18} />
                  )}
                </button>
              </div>

              {/* Table Lines */}
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-50">
                    <th className="text-left font-medium p-3 w-[15%]">Kode</th>
                    <th className="text-left font-medium p-3 w-[45%]">Akun</th>
                    <th className="text-right font-medium p-3 w-[20%]">
                      Debit
                    </th>
                    <th className="text-right font-medium p-3 w-[20%]">
                      Kredit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="p-3 font-mono text-slate-500 text-xs">
                        {item.account_code}
                      </td>
                      <td className="p-3 text-slate-700 font-medium">
                        {item.account_name}
                      </td>
                      <td className="p-3 text-right text-slate-600 font-mono">
                        {item.debit_amount > 0 ? (
                          formatMoney(item.debit_amount)
                        ) : (
                          <span className="text-slate-200">-</span>
                        )}
                      </td>
                      <td className="p-3 text-right text-slate-600 font-mono">
                        {item.credit_amount > 0 ? (
                          formatMoney(item.credit_amount)
                        ) : (
                          <span className="text-slate-200">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {/* Footer Totals */}
                <tfoot className="bg-slate-50/30 text-xs font-bold text-slate-500">
                  <tr>
                    <td
                      colSpan={2}
                      className="p-2 text-right uppercase tracking-wider"
                    >
                      Total
                    </td>
                    <td
                      className={`p-2 text-right font-mono ${
                        isBalanced ? "text-slate-700" : "text-red-600 bg-red-50"
                      }`}
                    >
                      {formatMoney(totalDebit)}
                    </td>
                    <td
                      className={`p-2 text-right font-mono ${
                        isBalanced ? "text-slate-700" : "text-red-600 bg-red-50"
                      }`}
                    >
                      {formatMoney(totalCredit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              {!isBalanced && (
                <div className="bg-red-50 text-red-600 text-xs p-2 flex items-center justify-center gap-2 font-bold border-t border-red-100">
                  <AlertCircle size={14} /> JURNAL TIDAK BALANCE
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
      <div className="bg-slate-100/50 p-4 rounded-full mb-3">
        <FileText size={40} className="text-slate-300" />
      </div>
      <p className="font-medium text-slate-600">Tidak ada data laporan.</p>
      <p className="text-xs mt-1">
        Coba ubah filter tanggal atau klik "Tampilkan".
      </p>
    </div>
  );

  return (
    <div className="min-h-screen p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* ─── HEADER ─── */}
        <div className="flex flex-col md:flex-row flex-wrap justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <BookOpen size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Laporan Keuangan</h1>
              <p className="text-slate-400 text-sm">Neraca, Laba Rugi & Arus Kas real-time.</p>
            </div>
          </div>
          <button
            onClick={downloadExcel}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5 transition-all"
          >
            <Download size={17} /> Download Excel
          </button>
        </div>

        {/* --- FILTER BAR --- */}
        <div className="glass-panel p-3 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row flex-wrap gap-4 items-center">
          <div className="bg-slate-100/50 p-1 rounded-xl flex self-start md:self-auto">
            <button
              onClick={() => setFilterMode("daily")}
              className={`px-4 py-2 rounded-md text-sm font-bold transition ${
                filterMode === "daily"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Harian
            </button>
            <button
              onClick={() => setFilterMode("range")}
              className={`px-4 py-2 rounded-md text-sm font-bold transition ${
                filterMode === "range"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Rentang
            </button>
          </div>

          <div className="flex-1 flex items-center gap-2 w-full">
            {filterMode === "daily" ? (
              <div className="flex items-center gap-2 bg-transparent p-1 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors">
                <button
                  onClick={() => changeDay(-1)}
                  className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-500 transition"
                  title="Hari Sebelumnya"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="relative">
                  <input
                    type="date"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-transparent font-bold text-slate-800 outline-none w-40 cursor-pointer"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3 top-2.5 text-blue-500"
                  />
                </div>

                <button
                  onClick={() => changeDay(1)}
                  className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-500 transition"
                  title="Hari Berikutnya"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
                <div className="flex items-center gap-2 bg-transparent p-1 rounded-xl border border-slate-200 w-full md:w-auto hover:border-blue-300 transition-colors">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-2 bg-transparent text-slate-800 font-medium text-sm outline-none cursor-pointer"
                  />
                  <span className="text-slate-300">-</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-2 bg-transparent text-slate-800 font-medium text-sm outline-none cursor-pointer"
                  />
                </div>
                <button
                  onClick={fetchReports}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow-md shadow-blue-100 transition transform active:scale-95 w-full md:w-auto justify-center"
                >
                  <Search size={16} /> Refresh
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ─── TABS ─── */}
        <div className="flex gap-1 mb-4 bg-slate-100 p-1 rounded-2xl w-fit">
          {[
            { id: "IS", label: "Laba Rugi", emoji: "📊" },
            { id: "BS", label: "Neraca", emoji: "⚖️" },
            { id: "CF", label: "Arus Kas", emoji: "💸" },
            { id: "JOURNAL", label: "Jurnal", emoji: "📝" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-sm font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <span>{tab.emoji}</span> {tab.label}
            </button>
          ))}
        </div>

        {/* DATA CONTAINER */}
        <div className="glass-panel rounded-3xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
          {activeTab === "IS" && renderFinancialTable(reportData.IS)}
          
          {/* BAGIAN NERACA DENGAN TOGGLE MODE */}
          {activeTab === "BS" && (
            <div>
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-600">
                  Mode Tampilan Neraca:
                </span>
                <div className="flex bg-slate-200/50 p-1 rounded-lg w-fit">
                  <button
                    onClick={() => setBsMode("standard")}
                    className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                      bsMode === "standard"
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    Standar (Akumulatif)
                  </button>
                  <button
                    onClick={() => setBsMode("periodic")}
                    className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
                      bsMode === "periodic"
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    Mutasi (Periode Saja)
                  </button>
                </div>
              </div>
              
              {/* Render data berdasarkan mode yang dipilih */}
              {renderFinancialTable(
                bsMode === "standard" ? reportData.BS : reportData.BS_Periodic
              )}
            </div>
          )}

          {activeTab === "CF" && renderFinancialTable(reportData.CF)}
          {activeTab === "JOURNAL" && renderJournalList(reportData.Journal)}
        </div>
      </div>
    </div>
  );
}