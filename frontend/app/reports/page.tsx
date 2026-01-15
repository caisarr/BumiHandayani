"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Download,
  Search,
  FileText,
  RefreshCw,
  BookOpen,
  Calculator,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Trash2,
  AlertCircle,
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
  CF: ReportRow[];
  Journal: JournalRow[];
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // --- STATE FILTER TANGGAL ---
  const [filterMode, setFilterMode] = useState<"daily" | "range">("daily");
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(
    firstDay.toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);

  const [reportData, setReportData] = useState<ReportData>({
    IS: [],
    BS: [],
    CF: [],
    Journal: [],
  });

  const [activeTab, setActiveTab] = useState<"IS" | "BS" | "CF" | "JOURNAL">(
    "IS"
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
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  // --- FETCH DATA ---
  const fetchReports = async () => {
    setLoading(true);
    const { start, end } = getFilterParams();

    try {
      const res = await api.get("/reports/view", {
        params: { start_date: start, end_date: end },
      });
      const data = res.data || { IS: [], BS: [], CF: [], Journal: [] };
      setReportData({
        IS: Array.isArray(data.IS) ? data.IS : [],
        BS: Array.isArray(data.BS) ? data.BS : [],
        CF: Array.isArray(data.CF) ? data.CF : [],
        Journal: Array.isArray(data.Journal) ? data.Journal : [],
      });
    } catch (error) {
      console.error(error);
      alert("Gagal memuat data laporan.");
    } finally {
      setLoading(false);
    }
  };

  // --- DELETE JOURNAL ---
  const handleDeleteJournal = async (journalId: number) => {
    if (
      !confirm(
        "Apakah Anda yakin ingin menghapus transaksi jurnal ini? Tindakan ini tidak dapat dibatalkan."
      )
    )
      return;

    setDeletingId(journalId);
    try {
      await api.delete(`/journal-entries/${journalId}`);
      // Hapus dari state lokal agar tidak perlu fetch ulang (optimistic update UI)
      setReportData((prev) => ({
        ...prev,
        Journal: prev.Journal.filter((row) => row.journal_id !== journalId),
      }));
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus jurnal.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    if (filterMode === "daily") {
      fetchReports();
    }
  }, [currentDate, filterMode]);

  const downloadExcel = async () => {
    const { start, end } = getFilterParams();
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
    } catch (error) {
      alert("Gagal download Excel.");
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

  // --- RENDER FINANCIAL REPORTS (Laba Rugi, Neraca, CF) ---
  const renderFinancialTable = (rows: ReportRow[]) => {
    if (!rows || rows.length === 0) return <EmptyState />;
    return (
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase sticky top-0">
          <tr>
            <th className="p-4 w-[70%]">Keterangan Akun</th>
            <th className="p-4 w-[30%] text-right">Jumlah (IDR)</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {rows.map((row, idx) => {
            if (row.Type === "spacer")
              return <tr key={idx} className="h-4"></tr>;
            const paddingLeft =
              row.Level === 0 ? "pl-4" : row.Level === 1 ? "pl-8" : "pl-12";
            let textStyle = "text-slate-600";
            let bgStyle = "hover:bg-slate-50";
            let borderStyle = "";

            if (row.Type === "header") {
              textStyle = "font-bold text-slate-900 uppercase";
              bgStyle = "bg-slate-100";
            } else if (row.Type === "sub_header") {
              textStyle = "font-bold text-slate-800";
              bgStyle = "bg-slate-50";
            } else if (row.Type === "total") {
              textStyle = "font-bold text-slate-900";
              borderStyle = "border-t border-slate-300";
            } else if (row.Type === "grand_total") {
              textStyle = "font-extrabold text-blue-700";
              bgStyle = "bg-blue-50";
              borderStyle = "border-t-2 border-blue-200 border-b-2";
            }

            return (
              <tr key={idx} className={`transition ${bgStyle} ${borderStyle}`}>
                <td className={`p-3 ${paddingLeft} ${textStyle}`}>
                  {row.Deskripsi}
                </td>
                <td className={`p-3 text-right ${textStyle}`}>
                  {row.Jumlah !== null ? formatMoney(row.Jumlah) : ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  // --- RENDER JOURNAL (Tampilan Baru: Grouped Cards) ---
  const renderJournalList = (rows: JournalRow[]) => {
    if (!rows || rows.length === 0) return <EmptyState />;

    // 1. Grouping Data berdasarkan journal_id
    const groupedData: { [key: number]: JournalRow[] } = {};
    rows.forEach((row) => {
      if (!groupedData[row.journal_id]) {
        groupedData[row.journal_id] = [];
      }
      groupedData[row.journal_id].push(row);
    });

    // 2. Render Cards
    return (
      <div className="bg-slate-50 p-4 space-y-4">
        {Object.keys(groupedData).map((jidStr) => {
          const jid = parseInt(jidStr);
          const items = groupedData[jid];
          const headerInfo = items[0]; // Ambil info header dari item pertama

          const totalDebit = items.reduce((sum, i) => sum + i.debit_amount, 0);
          const totalCredit = items.reduce(
            (sum, i) => sum + i.credit_amount,
            0
          );
          const isBalanced = Math.abs(totalDebit - totalCredit) < 1;

          return (
            <div
              key={jid}
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Header Card */}
              <div className="bg-slate-100 px-4 py-3 flex justify-between items-center border-b border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
                  <span className="font-mono text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded border border-slate-300">
                    #{jid}
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    {headerInfo.transaction_date}
                  </span>
                  <span className="text-sm text-slate-600 border-l border-slate-300 pl-4">
                    {headerInfo.description_entry}
                    {headerInfo.invoice_number &&
                      headerInfo.invoice_number !== "-" && (
                        <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                          Ref: {headerInfo.invoice_number}
                        </span>
                      )}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteJournal(jid)}
                  disabled={deletingId === jid}
                  className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition"
                  title="Hapus Transaksi Jurnal Ini"
                >
                  {deletingId === jid ? (
                    <RefreshCw className="animate-spin" size={18} />
                  ) : (
                    <Trash2 size={18} />
                  )}
                </button>
              </div>

              {/* Table Lines */}
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-100">
                    <th className="text-left font-medium p-3 w-[15%]">
                      Kode Akun
                    </th>
                    <th className="text-left font-medium p-3 w-[45%]">
                      Nama Akun
                    </th>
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
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50"
                    >
                      <td className="p-3 font-mono text-slate-500 text-xs">
                        {item.account_code}
                      </td>
                      <td className="p-3 text-slate-700 font-medium">
                        {item.account_name}
                      </td>
                      <td className="p-3 text-right text-slate-600 font-mono">
                        {item.debit_amount > 0
                          ? formatMoney(item.debit_amount)
                          : "-"}
                      </td>
                      <td className="p-3 text-right text-slate-600 font-mono">
                        {item.credit_amount > 0
                          ? formatMoney(item.credit_amount)
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {/* Footer Totals per Journal */}
                <tfoot className="bg-slate-50/50 text-xs font-bold text-slate-500">
                  <tr>
                    <td colSpan={2} className="p-2 text-right uppercase">
                      Total
                    </td>
                    <td
                      className={`p-2 text-right ${
                        isBalanced ? "text-slate-700" : "text-red-500"
                      }`}
                    >
                      {formatMoney(totalDebit)}
                    </td>
                    <td
                      className={`p-2 text-right ${
                        isBalanced ? "text-slate-700" : "text-red-500"
                      }`}
                    >
                      {formatMoney(totalCredit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              {!isBalanced && (
                <div className="bg-red-50 text-red-600 text-xs p-2 flex items-center justify-center gap-2 font-bold">
                  <AlertCircle size={14} /> Warning: Jurnal Tidak Balance!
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
      <FileText size={48} className="mb-2 opacity-20" />
      <p>Tidak ada data.</p>
      <p className="text-xs">Klik "Tampilkan" untuk memuat laporan.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="text-amber-500" /> Laporan Keuangan
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Neraca, Laba Rugi, Arus Kas, dan Detail Jurnal
            </p>
          </div>
          <button
            onClick={downloadExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-200 transition"
          >
            <Download size={18} /> Download Excel
          </button>
        </div>

        {/* --- FILTER BAR --- */}
        <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 items-center">
          {/* Toggle Harian / Rentang */}
          <div className="bg-slate-100 p-1 rounded-lg flex self-start md:self-auto">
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

          {/* Input Area */}
          <div className="flex-1 flex items-center gap-2 w-full">
            {filterMode === "daily" ? (
              <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => changeDay(-1)}
                  className="p-2 hover:bg-slate-200 rounded-md text-slate-500"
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
                    className="absolute left-3 top-2.5 text-slate-400"
                  />
                </div>

                <button
                  onClick={() => changeDay(1)}
                  className="p-2 hover:bg-slate-200 rounded-md text-slate-500"
                  title="Hari Berikutnya"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
                <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200 w-full md:w-auto">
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
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow-sm transition w-full md:w-auto justify-center"
                >
                  <Search size={16} /> Tampilkan
                </button>
              </div>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-4 border-b border-slate-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab("IS")}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === "IS"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Laba Rugi
          </button>
          <button
            onClick={() => setActiveTab("BS")}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === "BS"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Neraca
          </button>
          <button
            onClick={() => setActiveTab("CF")}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === "CF"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <TrendingUp size={16} /> Arus Kas
          </button>
          <button
            onClick={() => setActiveTab("JOURNAL")}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
              activeTab === "JOURNAL"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <FileText size={16} /> Jurnal Umum
          </button>
        </div>

        {/* DATA CONTAINER */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <RefreshCw className="animate-spin mb-2" size={32} />
              <p>Memproses Data Akuntansi...</p>
            </div>
          ) : (
            <>
              {activeTab === "IS" && renderFinancialTable(reportData.IS)}
              {activeTab === "BS" && renderFinancialTable(reportData.BS)}
              {activeTab === "CF" && renderFinancialTable(reportData.CF)}
              {activeTab === "JOURNAL" && renderJournalList(reportData.Journal)}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
