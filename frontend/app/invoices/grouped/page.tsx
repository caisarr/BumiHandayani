"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutList,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  FileText,
  Loader2,
  TrendingUp,
  Search,
  Calendar,
  CalendarDays,
  DollarSign,
  Wallet,
  Pencil,
  Printer, // Import Icon Printer
} from "lucide-react";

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
  total_amount: number;
  total_profit?: number;
  contacts?: {
    name: string;
  };
}

interface GroupedData {
  contactName: string;
  invoices: Invoice[];
  totalAmount: number;
  totalProfit: number;
  isExpanded: boolean;
}

export default function GroupedInvoicesPage() {
  const [groups, setGroups] = useState<GroupedData[]>([]);
  const [loading, setLoading] = useState(false);
  const [grandTotal, setGrandTotal] = useState({ amount: 0, profit: 0 });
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

  useEffect(() => {
    fetchData();
  }, [currentDate, filterMode, startDate, endDate]); // Trigger fetch saat filter berubah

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
          limit: 5000,
          start_date: finalStart,
          end_date: finalEnd,
          _t: timestamp,
        },
      });

      const data: Invoice[] = res.data;

      const allAmount = data.reduce((sum, inv) => sum + inv.total_amount, 0);
      const allProfit = data.reduce(
        (sum, inv) => sum + (inv.total_profit || 0),
        0
      );
      setGrandTotal({ amount: allAmount, profit: allProfit });

      const groupedMap: { [key: string]: Invoice[] } = {};

      data.forEach((inv) => {
        const name = inv.contacts?.name || "Umum / Tanpa Nama";
        if (!groupedMap[name]) {
          groupedMap[name] = [];
        }
        groupedMap[name].push(inv);
      });

      const groupArray: GroupedData[] = Object.keys(groupedMap).map((key) => {
        const invoices = groupedMap[key];
        const totalAmount = invoices.reduce(
          (sum, inv) => sum + (inv.total_amount || 0),
          0
        );
        const totalProfit = invoices.reduce(
          (sum, inv) => sum + (inv.total_profit || 0),
          0
        );

        return {
          contactName: key,
          invoices: invoices,
          totalAmount,
          totalProfit,
          isExpanded: false,
        };
      });

      groupArray.sort((a, b) => b.totalAmount - a.totalAmount);
      setGroups(groupArray);
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleGroup = (index: number) => {
    setGroups((prev) =>
      prev.map((g, i) =>
        i === index ? { ...g, isExpanded: !g.isExpanded } : g
      )
    );
  };

  const changeDay = (days: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + days);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  // --- Fungsi Cetak (Trigger Browser Print) ---
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 print:bg-white">
      <div className="max-w-6xl mx-auto p-4 md:p-8 print:p-0 print:max-w-none">
        {/* ======================= */}
        {/* TAMPILAN LAYAR       */}
        {/* ======================= */}

        <div className="print:hidden">
          {/* HEADER PAGE */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <Link
                href="/transactions"
                className="bg-white p-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition text-slate-500"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <LayoutList className="text-blue-600" /> Rekap Harian
                </h1>
                <p className="text-slate-500 text-xs md:text-sm">
                  Pantau omzet & profit per dapur.
                </p>
              </div>
            </div>

            {/* TOMBOL CETAK PDF */}
            <button
              onClick={handlePrint}
              className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg transition"
            >
              <Printer size={18} /> Cetak / PDF
            </button>
          </div>

          {/* --- GRAND SUMMARY CARD --- */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-5 text-white shadow-lg shadow-blue-200 flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                    <Wallet size={14} /> Total Penjualan (Semua)
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black">
                    {formatRupiah(grandTotal.amount)}
                  </h2>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <DollarSign size={24} className="text-white" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl p-5 text-white shadow-lg shadow-emerald-200 flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                    <TrendingUp size={14} /> Total Keuntungan (Semua)
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black">
                    {formatRupiah(grandTotal.profit)}
                  </h2>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <TrendingUp size={24} className="text-white" />
                </div>
              </div>
            </div>
          )}

          {/* --- FILTER BAR --- */}
          <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-3 items-start md:items-center">
            <div className="bg-slate-100 p-1 rounded-lg flex w-full md:w-auto">
              <button
                onClick={() => setFilterMode("daily")}
                className={`flex-1 md:flex-none px-4 py-2 rounded-md text-sm font-bold transition text-center ${
                  filterMode === "daily"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Harian
              </button>
              <button
                onClick={() => setFilterMode("range")}
                className={`flex-1 md:flex-none px-4 py-2 rounded-md text-sm font-bold transition text-center ${
                  filterMode === "range"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Rentang
              </button>
            </div>

            <div className="flex-1 w-full md:w-auto">
              {filterMode === "daily" ? (
                <div className="flex items-center gap-2 w-full">
                  <button
                    onClick={() => changeDay(-1)}
                    className="p-2 hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="relative flex-1">
                    <input
                      type="date"
                      value={currentDate}
                      onChange={(e) => setCurrentDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:ring-2 focus:ring-blue-500 text-sm"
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
                <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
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
                    <Search size={16} /> Cari
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* LOADING STATE */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="animate-spin mb-2" size={40} />
              <p>Memuat data...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {groups.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-slate-200 text-slate-400">
                  <CalendarDays className="mx-auto mb-3 opacity-20" size={48} />
                  <p className="text-sm">
                    Tidak ada transaksi pada periode ini.
                  </p>
                </div>
              ) : (
                groups.map((group, index) => (
                  <div
                    key={group.contactName}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300"
                  >
                    {/* Header Card (Responsive) */}
                    <div
                      onClick={() => toggleGroup(index)}
                      className="p-4 cursor-pointer hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 flex-1">
                        <button className="text-slate-400 mt-1 sm:mt-0">
                          {group.isExpanded ? (
                            <ChevronDown size={20} />
                          ) : (
                            <ChevronRight size={20} />
                          )}
                        </button>
                        <div>
                          <h3 className="font-bold text-base md:text-lg text-slate-800 leading-tight">
                            {group.contactName}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {group.invoices.length} Invoice
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-row sm:flex-col md:flex-row items-center sm:items-end md:items-center justify-between sm:justify-end gap-2 md:gap-8 border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0 mt-2 sm:mt-0">
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] uppercase font-bold text-emerald-500 flex items-center justify-start sm:justify-end gap-1">
                            <TrendingUp size={12} /> Profit
                          </p>
                          <p className="font-bold text-sm md:text-lg text-emerald-600">
                            {formatRupiah(group.totalProfit)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase font-bold text-slate-400">
                            Penjualan
                          </p>
                          <p className="font-black text-sm md:text-xl text-blue-600">
                            {formatRupiah(group.totalAmount)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Body (Expanded) */}
                    {group.isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50/50 p-0 md:p-4">
                        {/* DESKTOP TABLE */}
                        <div className="hidden md:block bg-white rounded-lg border border-slate-200 overflow-hidden">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 text-xs uppercase">
                              <tr>
                                <th className="p-3 pl-4">No. Invoice</th>
                                <th className="p-3">Tanggal</th>
                                <th className="p-3 text-right">Total Jual</th>
                                <th className="p-3 text-right text-emerald-600">
                                  Profit
                                </th>
                                <th className="p-3 text-center">Aksi</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {group.invoices.map((inv) => (
                                <tr
                                  key={inv.id}
                                  className="hover:bg-slate-50 transition"
                                >
                                  <td className="p-3 pl-4 font-medium text-blue-600">
                                    <Link href={`/invoices/view/${inv.id}`}>
                                      {inv.invoice_number}
                                    </Link>
                                  </td>
                                  <td className="p-3 text-slate-600">
                                    {inv.transaction_date}
                                  </td>
                                  <td className="p-3 text-right font-mono text-slate-700">
                                    {formatRupiah(inv.total_amount)}
                                  </td>
                                  <td className="p-3 text-right font-mono font-bold text-emerald-600 bg-emerald-50/30">
                                    {inv.total_profit
                                      ? formatRupiah(inv.total_profit)
                                      : "-"}
                                  </td>
                                  <td className="p-3 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                      <Link
                                        href={`/invoices/view/${inv.id}`}
                                        className="text-slate-400 hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50 transition"
                                        title="Lihat Detail"
                                      >
                                        <FileText size={16} />
                                      </Link>
                                      <Link
                                        href={`/invoices/edit/${inv.id}`}
                                        className="text-slate-400 hover:text-amber-600 p-1.5 rounded-md hover:bg-amber-50 transition"
                                        title="Edit Invoice"
                                      >
                                        <Pencil size={16} />
                                      </Link>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* MOBILE CARD LIST */}
                        <div className="md:hidden divide-y divide-slate-200 border-t border-b border-slate-200 bg-white">
                          {group.invoices.map((inv) => (
                            <Link
                              key={inv.id}
                              href={`/invoices/view/${inv.id}`}
                              className="block p-4 active:bg-slate-50"
                            >
                              <div className="flex justify-between items-start mb-2">
                                <span className="font-bold text-blue-600 text-sm">
                                  {inv.invoice_number}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {inv.transaction_date}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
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
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* ======================= */}
        {/* TAMPILAN CETAK       */}
        {/* ======================= */}
        <div className="hidden print:block">
          {/* Header Kop */}
          <div className="text-center border-b-4 border-double border-slate-800 pb-4 mb-8">
            <h1 className="text-2xl font-black tracking-wider uppercase mb-1">
              KOPERASI TRISAKTI BHAKTI NUSANTARA
            </h1>
            <h2 className="text-lg font-bold text-slate-600 uppercase">
              Rekapitulasi Penjualan Per Dapur
            </h2>
            <p className="text-sm text-slate-500 mt-2 italic">
              Periode:{" "}
              {filterMode === "daily"
                ? currentDate
                : `${startDate} s/d ${endDate}`}
            </p>
          </div>

          {/* Grand Summary */}
          <div className="flex justify-between items-center mb-8 border border-slate-300 p-4 rounded-lg bg-slate-50">
            <div className="text-center w-1/2 border-r border-slate-300">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">
                Total Penjualan
              </p>
              <p className="text-xl font-black text-slate-900">
                {formatRupiah(grandTotal.amount)}
              </p>
            </div>
            <div className="text-center w-1/2">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">
                Total Profit
              </p>
              <p className="text-xl font-black text-slate-900">
                {formatRupiah(grandTotal.profit)}
              </p>
            </div>
          </div>

          {/* List Group */}
          <div className="space-y-8">
            {groups.map((group) => (
              <div key={group.contactName} className="break-inside-avoid">
                {/* Group Header */}
                <div className="flex justify-between items-end border-b-2 border-slate-800 pb-1 mb-2">
                  <h3 className="font-bold text-lg text-slate-900 uppercase">
                    {group.contactName}
                  </h3>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-500 uppercase mr-2">
                      Total Dapur:
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatRupiah(group.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Group Table */}
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-300">
                      <th className="py-1 px-2 font-bold w-[30%]">
                        No. Invoice
                      </th>
                      <th className="py-1 px-2 font-bold w-[30%]">Tanggal</th>
                      <th className="py-1 px-2 font-bold text-right w-[20%]">
                        Total
                      </th>
                      <th className="py-1 px-2 font-bold text-right w-[20%]">
                        Profit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.invoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-slate-100">
                        <td className="py-1 px-2">{inv.invoice_number}</td>
                        <td className="py-1 px-2">{inv.transaction_date}</td>
                        <td className="py-1 px-2 text-right font-mono">
                          {formatRupiah(inv.total_amount)}
                        </td>
                        <td className="py-1 px-2 text-right font-mono">
                          {formatRupiah(inv.total_profit || 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Global Style Print */}
      <style jsx global>{`
        @media print {
          @page {
            margin: 10mm;
            size: auto;
          }
          body {
            background: white;
            color: black;
          }
          .print\\:hidden {
            display: none !important;
          }
          .break-inside-avoid {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
