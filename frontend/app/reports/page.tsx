"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Download, Search, FileText, RefreshCw, BookOpen } from "lucide-react";

// --- TIPE DATA ---
interface ReportRow {
  Deskripsi: string;
  Jumlah: number | null;
}

interface JournalLine {
  id: number;
  account_code: string;
  debit_amount: number;
  credit_amount: number;
}

interface JournalEntry {
  id: number;
  transaction_date: string;
  description: string;
  reference_id: string;
  journal_lines: JournalLine[];
}

interface ReportData {
  IS: ReportRow[];
  BS: ReportRow[];
  Journal: JournalEntry[]; // <--- Tambahan Data Jurnal
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(false);

  // Setup Tanggal
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState(
    firstDay.toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);

  const [reportData, setReportData] = useState<ReportData>({
    IS: [],
    BS: [],
    Journal: [],
  });

  // Tambah Tab 'JOURNAL'
  const [activeTab, setActiveTab] = useState<"IS" | "BS" | "JOURNAL">("IS");

  const fetchReports = async () => {
    setLoading(true);
    try {
      // Panggil 2 API secara paralel (Laporan Keuangan & Jurnal)
      const [resReports, resJournal] = await Promise.all([
        api.get("/reports/view", {
          params: { start_date: startDate, end_date: endDate },
        }),
        api.get("/journal", {
          params: { start_date: startDate, end_date: endDate },
        }),
      ]);

      const data = resReports.data || { IS: [], BS: [] };

      setReportData({
        IS: Array.isArray(data.IS) ? data.IS : [],
        BS: Array.isArray(data.BS) ? data.BS : [],
        Journal: Array.isArray(resJournal.data) ? resJournal.data : [],
      });
    } catch (error) {
      console.error("Gagal load laporan:", error);
      alert("Gagal memuat data. Pastikan backend berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const downloadExcel = async () => {
    try {
      const response = await api.get("/reports/download", {
        params: { start_date: startDate, end_date: endDate },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Laporan_${startDate}_${endDate}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error(error);
      alert("Gagal download Excel.");
    }
  };

  // Helper Format Uang
  const formatMoney = (val: number | null | undefined) => {
    if (val === null || val === undefined) return "";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);
  };

  // --- RENDER TABLE LOGIC ---

  // 1. Render Tabel Laba Rugi / Neraca (Sama seperti sebelumnya)
  const renderFinancialTable = (rows: ReportRow[]) => {
    const isHeader = (row: ReportRow) =>
      row.Jumlah === null && (row.Deskripsi || "") !== "";
    const isTotal = (row: ReportRow) => {
      const desc = (row.Deskripsi || "").toUpperCase();
      return desc.includes("TOTAL") || desc.includes("LABA BERSIH");
    };
    const isSpacer = (row: ReportRow) =>
      (row.Deskripsi === "" || !row.Deskripsi) && row.Jumlah === null;

    if (!rows || rows.length === 0) return <EmptyState />;

    return (
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
          <tr>
            <th className="p-4 w-[70%]">Keterangan Akun</th>
            <th className="p-4 w-[30%] text-right">Jumlah (IDR)</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {rows.map((row, idx) => {
            const headerStyle = isHeader(row)
              ? "font-bold text-slate-900 bg-slate-50 mt-4"
              : "";
            const totalStyle = isTotal(row)
              ? "font-bold text-slate-900 bg-amber-50 border-t border-amber-100"
              : "";
            const spacerStyle = isSpacer(row) ? "h-6" : "";
            const indentStyle =
              !isHeader(row) && !isTotal(row) && !isSpacer(row)
                ? "pl-8 text-slate-600"
                : "pl-4";

            return (
              <tr
                key={idx}
                className={`hover:bg-slate-50 transition ${headerStyle} ${totalStyle} ${spacerStyle}`}
              >
                <td className={`p-3 ${indentStyle}`}>{row.Deskripsi}</td>
                <td className="p-3 text-right font-medium">
                  {formatMoney(row.Jumlah)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  // 2. Render Tabel Jurnal (Baru)
  const renderJournalTable = (entries: JournalEntry[]) => {
    if (!entries || entries.length === 0) return <EmptyState />;

    return (
      <table className="w-full text-left border-collapse text-sm">
        <thead className="bg-slate-100 text-slate-500 font-bold uppercase text-xs border-b border-slate-200">
          <tr>
            <th className="p-3 w-[15%]">Tanggal</th>
            <th className="p-3 w-[35%]">Keterangan / No. Bukti</th>
            <th className="p-3 w-[20%]">Akun</th>
            <th className="p-3 w-[15%] text-right">Debit</th>
            <th className="p-3 w-[15%] text-right">Kredit</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {entries.map((entry) =>
            // Kita render multiple row untuk 1 transaksi (Header + Lines)
            entry.journal_lines.map((line, lineIdx) => (
              <tr
                key={`${entry.id}-${line.id}`}
                className="hover:bg-slate-50 group"
              >
                {/* Kolom Tanggal & Desc hanya muncul di baris pertama tiap transaksi */}
                <td className="p-3 align-top text-slate-500 font-medium">
                  {lineIdx === 0 ? entry.transaction_date : ""}
                </td>
                <td className="p-3 align-top">
                  {lineIdx === 0 && (
                    <div>
                      <p className="font-bold text-slate-800">
                        {entry.description}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 bg-slate-100 inline-block px-1.5 py-0.5 rounded">
                        #{entry.reference_id || "-"}
                      </p>
                    </div>
                  )}
                </td>
                <td className="p-3 align-top font-mono text-slate-600">
                  {line.account_code}
                </td>
                <td className="p-3 align-top text-right font-mono text-slate-700">
                  {line.debit_amount > 0 ? formatMoney(line.debit_amount) : "-"}
                </td>
                <td className="p-3 align-top text-right font-mono text-slate-700">
                  {line.credit_amount > 0
                    ? formatMoney(line.credit_amount)
                    : "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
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
      <div className="max-w-6xl mx-auto">
        {" "}
        {/* Lebarkan container sedikit agar tabel jurnal muat */}
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="text-amber-500" /> Laporan Keuangan
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Neraca, Laba Rugi, dan Detail Jurnal
            </p>
          </div>
          <button
            onClick={downloadExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-200 transition"
          >
            <Download size={18} /> Download Excel
          </button>
        </div>
        {/* FILTER BAR */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 items-end md:items-center">
          <div className="flex items-center gap-2 flex-1 w-full">
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                Dari Tanggal
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-medium"
              />
            </div>
            <div className="text-slate-300 mt-6">-</div>
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                Sampai Tanggal
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-medium"
              />
            </div>
          </div>
          <button
            onClick={fetchReports}
            disabled={loading}
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition disabled:opacity-70"
          >
            {loading ? (
              <RefreshCw className="animate-spin" size={18} />
            ) : (
              <Search size={18} />
            )}
            Tampilkan
          </button>
        </div>
        {/* TABS NAVIGATION */}
        <div className="flex gap-2 mb-4 border-b border-slate-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab("IS")}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === "IS"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Laba Rugi (Income Statement)
          </button>
          <button
            onClick={() => setActiveTab("BS")}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === "BS"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Neraca (Balance Sheet)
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
        {/* MAIN CONTENT AREA */}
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
              {activeTab === "JOURNAL" &&
                renderJournalTable(reportData.Journal)}
            </>
          )}
        </div>
        {/* Helper Footer */}
        {!loading &&
          activeTab === "JOURNAL" &&
          reportData.Journal.length > 0 && (
            <p className="text-center text-xs text-slate-400 mt-4">
              Menampilkan total {reportData.Journal.length} transaksi jurnal
              dalam periode ini.
            </p>
          )}
      </div>
    </div>
  );
}
