"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  Pencil,
  Printer,
  PackageOpen,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

const formatDatePrint = () => {
  return new Date().toLocaleString("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  });
};

interface Invoice {
  id: number;
  invoice_number: string;
  transaction_date: string;
  invoice_category?: string; // TAMBAHAN KATEGORI
  status: string;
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
  bahanBakuAmount: number; 
  operasionalAmount: number; 
  susuAmount: number;
  totalProfit: number;
  isExpanded: boolean;
}

const toLocalISOString = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
};

export default function GroupedInvoicesPage() {
  const [isPrinting, setIsPrinting] = useState(false);

  const [filterMode, setFilterMode] = useState<"daily" | "range">("daily");
  const [currentDate, setCurrentDate] = useState(toLocalISOString(new Date()));
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return toLocalISOString(d);
  });
  const [endDate, setEndDate] = useState(toLocalISOString(new Date()));

  const {
    data: parsedData,
    isLoading: loading,
    refetch,
  } = useQuery({
    queryKey: ["grouped_invoices", currentDate, filterMode, startDate, endDate],
    queryFn: async () => {
      let finalStart = startDate;
      let finalEnd = endDate;

      if (filterMode === "daily") {
        finalStart = currentDate;
        finalEnd = currentDate;
      }

      const res = await api.get<{ groups: GroupedData[], grandTotal: { bahanBaku: number, operasional: number, susu: number, profit: number } }>(`/invoices/grouped`, {
        params: {
          start_date: finalStart,
          end_date: finalEnd,
        },
      });

      return res.data;
    },
  });

  const groups = parsedData?.groups || [];
  const grandTotal = parsedData?.grandTotal || {
    bahanBaku: 0,
    operasional: 0,
    susu: 0,
    profit: 0,
  };

  const [expandedGroups, setExpandedGroups] = useState<{ [key: number]: boolean }>({});

  const toggleGroup = (index: number) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const changeDay = (days: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + days);
    setCurrentDate(toLocalISOString(d));
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-transparent font-sans text-slate-900 print:bg-white print:m-0 print:p-0">
      <div className="max-w-6xl mx-auto p-4 md:p-8 print:p-0 print:max-w-none print:w-full print:min-w-0">
        <div className="print:hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <Link
                href="/transactions"
                className="glass-panel p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-slate-500"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <LayoutList className="text-blue-600" /> Rekap Harian
                </h1>
                <p className="text-slate-500 text-xs md:text-sm">
                  Pantau omzet bahan baku vs operasional per dapur.
                </p>
              </div>
            </div>

            <Button
              onClick={handlePrint}
              className="bg-slate-800 hover:bg-slate-900 text-white px-5 rounded-xl font-bold flex items-center gap-2 shadow-lg transition"
            >
              <Printer size={18} /> Cetak / PDF
            </Button>
          </div>
        </div>

        <div className="hidden print:block mb-6 border-b-2 border-slate-800 pb-4">
          <div className="text-center">
            <h2 className="text-xl font-bold uppercase tracking-wider text-slate-900">
              KOPERASI KONSUMEN TRISAKTI BHAKTI NUSANTARA
            </h2>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              LAPORAN REKAPITULASI PENJUALAN KATEGORI
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Periode:{" "}
              <strong>
                {filterMode === "daily"
                  ? currentDate
                  : `${startDate} s/d ${endDate}`}
              </strong>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Dicetak pada: {formatDatePrint()}
            </p>
          </div>
        </div>

        {!loading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 print:hidden">
              <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl p-5 text-white shadow-lg shadow-indigo-200 flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                    <PackageOpen size={14} /> Total Bahan Baku
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black">
                    {formatRupiah(grandTotal.bahanBaku)}
                  </h2>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl p-5 text-white shadow-lg shadow-blue-200 flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                    <PackageOpen size={14} /> Total Susu
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black">
                    {formatRupiah(grandTotal.susu)}
                  </h2>
                </div>
              </div>

              <div className="bg-gradient-to-br from-rose-500 to-rose-700 rounded-xl p-5 text-white shadow-lg shadow-rose-200 flex items-center justify-between">
                <div>
                  <p className="text-rose-100 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                    <Wallet size={14} /> Total Operasional
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black">
                    {formatRupiah(grandTotal.operasional)}
                  </h2>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl p-5 text-white shadow-lg shadow-emerald-200 flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-xs font-bold uppercase mb-1 flex items-center gap-1">
                    <TrendingUp size={14} /> Total Keuntungan
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black">
                    {formatRupiah(grandTotal.profit)}
                  </h2>
                </div>
              </div>
            </div>

            <div className="hidden print:block mb-8">
              <table className="w-full text-sm border border-slate-400 border-collapse">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-400 p-2 text-left">
                      Penjualan Bahan Baku
                    </th>
                    <th className="border border-slate-400 p-2 text-left">
                      Penjualan Susu
                    </th>
                    <th className="border border-slate-400 p-2 text-left">
                      Penjualan Operasional
                    </th>
                    <th className="border border-slate-400 p-2 text-right">
                      Total Keseluruhan Profit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-400 p-3 text-left font-bold text-lg">
                      {formatRupiah(grandTotal.bahanBaku)}
                    </td>
                    <td className="border border-slate-400 p-3 text-left font-bold text-lg">
                      {formatRupiah(grandTotal.susu)}
                    </td>
                    <td className="border border-slate-400 p-3 text-left font-bold text-lg">
                      {formatRupiah(grandTotal.operasional)}
                    </td>
                    <td className="border border-slate-400 p-3 text-right font-bold text-lg">
                      {formatRupiah(grandTotal.profit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="print:hidden glass-panel p-3 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-3 items-start md:items-center">
          <div className="bg-slate-100/50 p-1 rounded-xl flex w-full md:w-auto">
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
                <Button
                  variant="outline"
                  onClick={() => changeDay(-1)}
                  className="p-2 border-slate-200 text-slate-600"
                >
                  <ChevronLeft size={20} />
                </Button>
                <div className="relative flex-1">
                  <Input
                    type="date"
                    value={currentDate}
                    onChange={(e) => setCurrentDate(e.target.value)}
                    className="w-full pl-10 pr-4 bg-transparent border-slate-200 rounded-xl text-slate-800 font-bold focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <Calendar
                    size={16}
                    className="absolute left-3 top-2.5 text-slate-400"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => changeDay(1)}
                  className="p-2 border-slate-200 text-slate-600"
                >
                  <ChevronRight size={20} />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full sm:w-auto px-3 bg-transparent border-slate-200 rounded-xl text-slate-800 font-medium text-sm"
                  />
                  <span className="text-slate-300">-</span>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full sm:w-auto px-3 bg-transparent border-slate-200 rounded-xl text-slate-800 font-medium text-sm"
                  />
                </div>
                <Button
                  onClick={() => refetch()}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Search size={16} /> Cari
                </Button>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="animate-spin mb-2" size={40} />
            <p>Memuat data...</p>
          </div>
        ) : (
          <div className="space-y-4 print:space-y-6">
            {groups.length === 0 ? (
              <div className="text-center py-16 glass-panel rounded-3xl border border-slate-200 text-slate-400">
                <CalendarDays className="mx-auto mb-3 opacity-20" size={48} />
                <p className="text-sm">Tidak ada transaksi pada periode ini.</p>
              </div>
            ) : (
              groups.map((group, index) => (
                <div
                  key={group.contactName}
                  className="glass-panel rounded-3xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300 print:shadow-none print:border-none print:mb-2 print:break-inside-avoid"
                >
                  <div
                    onClick={() => toggleGroup(index)}
                    className="p-5 cursor-pointer hover:bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:bg-slate-200 print:border-y-2 print:border-slate-800 print:py-2 print:px-4 print:cursor-default"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <button className="text-slate-400 mt-1 sm:mt-0 print:hidden">
                        {expandedGroups[index] || isPrinting ? (
                          <ChevronDown size={20} />
                        ) : (
                          <ChevronRight size={20} />
                        )}
                      </button>
                      <div>
                        <h3 className="font-bold text-base md:text-lg text-slate-800 leading-tight print:text-black">
                          {group.contactName}
                        </h3>
                        <div className="flex gap-2 mt-1 print:hidden">
                          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">
                            BB: {formatRupiah(group.bahanBakuAmount)}
                          </span>
                          <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold">
                            SUSU: {formatRupiah(group.susuAmount)}
                          </span>
                          <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold">
                            OPS: {formatRupiah(group.operasionalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col md:flex-row items-center sm:items-end md:items-center justify-between sm:justify-end gap-2 md:gap-8 border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0 mt-2 sm:mt-0 print:border-none print:pt-0 print:mt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] uppercase font-bold text-emerald-500 flex items-center justify-start sm:justify-end gap-1 print:hidden">
                          <TrendingUp size={12} /> Profit
                        </p>
                        <p className="font-bold text-sm md:text-lg text-emerald-600 print:text-xs print:text-black">
                          <span className="hidden print:inline font-normal">
                            Profit:{" "}
                          </span>
                          {formatRupiah(group.totalProfit)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase font-bold text-slate-400 print:hidden">
                          Penjualan
                        </p>
                        <p className="font-black text-sm md:text-xl text-blue-600 print:text-sm print:text-black">
                          <span className="hidden print:inline font-normal">
                            Total:{" "}
                          </span>
                          {formatRupiah(group.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {(expandedGroups[index] || isPrinting) && (
                    <div className="border-t border-slate-200/50 bg-slate-50/30 p-0 md:p-5 print:bg-white print:p-0 print:mt-1">
                      <div className="hidden md:block print:block glass-panel rounded-2xl border border-slate-200 overflow-hidden print:border-none print:rounded-none">
                        <table className="w-full text-sm text-left print:border-collapse print:border print:border-slate-400">
                          <thead className="bg-slate-50/50 text-slate-500 font-semibold border-b border-slate-200/60 text-xs uppercase print:bg-slate-100 print:text-black print:border print:border-slate-400">
                            <tr>
                              <th className="p-3 pl-4 print:border print:border-slate-400 print:p-2">
                                No. Invoice
                              </th>
                              <th className="p-3 print:border print:border-slate-400 print:p-2">
                                Detail / Status
                              </th>
                              <th className="p-3 print:border print:border-slate-400 print:p-2">
                                Tanggal
                              </th>
                              <th className="p-3 text-right print:border print:border-slate-400 print:p-2">
                                Total Jual
                              </th>
                              <th className="p-3 text-right text-emerald-600 print:text-black print:border print:border-slate-400 print:p-2">
                                Profit
                              </th>
                              <th className="p-3 text-center print:hidden">
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 print:divide-slate-400">
                            {group.invoices.map((inv) => (
                              <tr
                                key={inv.id}
                                className="hover:bg-slate-50 transition print:hover:bg-white"
                              >
                                <td className="p-3 pl-4 font-medium text-blue-600 print:text-black print:border print:border-slate-400 print:p-2">
                                  {inv.invoice_number}
                                </td>
                                <td className="p-3 font-bold text-[10px] print:text-black print:border print:border-slate-400 print:p-2">
                                  {inv.invoice_category === "OPERASIONAL" ? (
                                    <span className="text-rose-600 mr-1">OPS</span>
                                  ) : inv.invoice_category === "SUSU" ? (
                                    <span className="text-blue-600 mr-1">SUSU</span>
                                  ) : (
                                    <span className="text-indigo-600 mr-1">BAHAN</span>
                                  )}
                                  {inv.status === "Paid" ? (
                                    <span className="bg-emerald-100 text-emerald-700 px-1 py-0.5 rounded">LUNAS</span>
                                  ) : (
                                    <span className="bg-amber-100 text-amber-700 px-1 py-0.5 rounded">HUTANG</span>
                                  )}
                                </td>
                                <td className="p-3 text-slate-600 print:text-black print:border print:border-slate-400 print:p-2">
                                  {inv.transaction_date}
                                </td>
                                <td className="p-3 text-right font-mono text-slate-700 print:text-black print:border print:border-slate-400 print:p-2">
                                  {formatRupiah(inv.total_amount)}
                                </td>
                                <td className="p-3 text-right font-mono font-bold text-emerald-600 bg-emerald-50/30 print:bg-transparent print:text-black print:border print:border-slate-400 print:p-2">
                                  {inv.total_profit
                                    ? formatRupiah(inv.total_profit)
                                    : "-"}
                                </td>
                                <td className="p-3 text-center print:hidden">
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
                                      title="Revisi Invoice"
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

                      <div className="md:hidden print:hidden flex flex-col gap-2 p-4">
                        {group.invoices.map((inv) => (
                          <div
                            key={inv.id}
                            className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex justify-between"
                          >
                            <div>
                              <span className="font-bold text-blue-600 text-sm block">
                                {inv.invoice_number}
                              </span>
                              <span className="text-[10px] font-bold text-slate-400">
                                {inv.invoice_category === "OPERASIONAL"
                                  ? "OPERASIONAL"
                                  : inv.invoice_category === "SUSU"
                                  ? "SUSU"
                                  : "BAHAN BAKU"}
                              </span>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-slate-800 text-sm">
                                {formatRupiah(inv.total_amount)}
                              </p>
                              <p className="font-bold text-emerald-600 text-xs">
                                P:{" "}
                                {inv.total_profit
                                  ? formatRupiah(inv.total_profit)
                                  : "-"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
        <style jsx global>{`
          @media print {
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
              background: white;
              width: 100%;
              margin: 0;
              padding: 0;
            }
            * {
              box-sizing: border-box !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
