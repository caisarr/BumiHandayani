"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutList,
  ChevronDown,
  ChevronRight,
  ChevronLeft, // Icon Baru
  FileText,
  Loader2,
  TrendingUp,
  Search,
  Calendar,
  CalendarDays, // Icon Baru
} from "lucide-react";

// Helper format Rupiah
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

  // --- STATE TANGGAL ---
  const [filterMode, setFilterMode] = useState<"daily" | "range">("daily");

  // State untuk Mode Harian (Default Hari Ini)
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // State untuk Mode Rentang
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(
    firstDay.toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);

  // --- EFFECT ---
  // Otomatis fetch data saat Mode berubah atau Tanggal Harian berubah
  useEffect(() => {
    if (filterMode === "daily") {
      fetchData();
    }
  }, [currentDate, filterMode]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();

      // Tentukan Start & End berdasarkan Mode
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

      const data: Invoice[] = res.data;

      // Logic Pengelompokan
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

  // Helper Ganti Hari (Prev/Next)
  const changeDay = (days: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + days);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* Header Page */}
        <div className="flex items-center gap-4 mb-6">
          <Link
            href="/transactions"
            className="bg-white p-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition text-slate-500"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <LayoutList className="text-blue-600" /> Rekap Harian
            </h1>
            <p className="text-slate-500 text-sm">
              Pantau omzet & profit per dapur per hari.
            </p>
          </div>
        </div>

        {/* FILTER BAR SIMPLE */}
        <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 mb-8 inline-flex flex-col md:flex-row gap-2">
          {/* Toggle Mode */}
          <div className="flex bg-slate-100 p-1 rounded-lg">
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
          <div className="flex items-center gap-2 px-2 py-1">
            {filterMode === "daily" ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => changeDay(-1)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
                  title="Hari Sebelumnya"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="relative">
                  <input
                    type="date"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                </div>

                <button
                  onClick={() => changeDay(1)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
                  title="Hari Berikutnya"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-sm outline-none"
                />
                <span className="text-slate-300">-</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-sm outline-none"
                />
                <button
                  onClick={fetchData}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2"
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
          /* LIST GROUPS */
          <div className="space-y-4">
            {groups.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 text-slate-400">
                <CalendarDays className="mx-auto mb-3 opacity-20" size={48} />
                <p>Tidak ada transaksi pada tanggal ini.</p>
              </div>
            ) : (
              groups.map((group, index) => (
                <div
                  key={group.contactName}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300"
                >
                  {/* Header Card */}
                  <div
                    onClick={() => toggleGroup(index)}
                    className="p-5 cursor-pointer hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <button className="text-slate-400">
                        {group.isExpanded ? (
                          <ChevronDown size={20} />
                        ) : (
                          <ChevronRight size={20} />
                        )}
                      </button>
                      <div>
                        <h3 className="font-bold text-lg text-slate-800">
                          {group.contactName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {group.invoices.length} Invoice
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 text-right">
                      <div className="hidden md:block">
                        <p className="text-[10px] uppercase font-bold text-emerald-500 flex items-center justify-end gap-1">
                          <TrendingUp size={12} /> Profit
                        </p>
                        <p className="font-bold text-lg text-emerald-600">
                          {formatRupiah(group.totalProfit)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-400">
                          Total Penjualan
                        </p>
                        <p className="font-black text-xl text-blue-600">
                          {formatRupiah(group.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  {group.isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                      <table className="w-full text-sm text-left bg-white rounded-lg border border-slate-200 overflow-hidden">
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
                                <Link
                                  href={`/invoices/view/${inv.id}`}
                                  className="text-slate-400 hover:text-blue-600 inline-block p-1"
                                  title="Lihat Detail"
                                >
                                  <FileText size={16} />
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
