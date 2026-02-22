"use client";

import React, { useState, useEffect } from "react";
import {
  Save,
  Plus,
  Trash2,
  ShoppingBag,
  Calendar,
  List,
  Search,
} from "lucide-react";
import { api } from "@/lib/axios";
import toast from "react-hot-toast";
import CurrencyInput from "@/components/CurrencyInput";

interface Account {
  account_code: string;
  account_name: string;
}
interface ExpenseLine {
  id: number;
  description: string;
  account_code: string;
  amount: number;
}

// --- INTERFACE UNTUK GROUPING PER HARI ---
interface HistoryItem {
  id: number;
  description: string;
  account_name: string;
  amount: number;
  journal_id: number;
}
interface HistoryGroup {
  date: string;
  items: HistoryItem[];
  dailyTotal: number;
}

export default function DailyExpensesPage() {
  const [activeTab, setActiveTab] = useState<"history" | "input">("history");

  // --- STATE FORM INPUT ---
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);
  const [purchaseAccounts, setPurchaseAccounts] = useState<Account[]>([]);
  const [selectedCashAccount, setSelectedCashAccount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lines, setLines] = useState<ExpenseLine[]>([
    { id: Date.now(), description: "", account_code: "", amount: 0 },
  ]);

  // --- STATE RIWAYAT (BOS) ---
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [historyGrouped, setHistoryGrouped] = useState<HistoryGroup[]>([]);
  const [grandTotalHistory, setGrandTotalHistory] = useState(0);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (activeTab === "history") {
      fetchHistory();
    }
  }, [activeTab, startDate, endDate]);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      const all: Account[] = res.data;

      const cash = all.filter((a) => a.account_code.startsWith("1"));

      // HANYA MENGAMBIL AKUN PEMBELIAN (Ketat: Awalan 5, tanpa akun Beban)
      const purchases = all.filter(
        (a) =>
          a.account_code.startsWith("5") ||
          a.account_name.toLowerCase().includes("pembelian") ||
          a.account_name.toLowerCase().includes("belanja") ||
          a.account_name.toLowerCase().includes("persediaan"),
      );

      setCashAccounts(cash);
      setPurchaseAccounts(purchases);
      if (cash.length > 0) setSelectedCashAccount(cash[0].account_code);
    } catch (error) {
      toast.error("Gagal memuat daftar akun");
    }
  };

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const coaRes = await api.get("/chart-of-accounts");
      const coaMap = new Map(
        coaRes.data.map((a: Account) => [a.account_code, a.account_name]),
      );

      const res = await api.get(
        `/journal?start_date=${startDate}&end_date=${endDate}&limit=10000`,
      );

      const groupedByDate: Record<string, HistoryItem[]> = {};
      let totalAll = 0;

      res.data.forEach((entry: any) => {
        // GEMBOK 1 DIBUKA: Kita HAPUS batasan entry_type === 'MANUAL'.
        // Sekarang AI, Sistem POS, dan Input Manual semuanya akan terbaca!

        const purchaseLines = entry.journal_lines.filter((l: any) => {
          const rawName = coaMap.get(l.account_code) || "";
          const accName = String(rawName).toLowerCase();

          // GEMBOK 2 DIPERLUAS: Tambahkan HPP dan COGS sebagai pembelian
          const isPurchaseAccount =
            l.account_code.startsWith("5") ||
            accName.includes("pembelian") ||
            accName.includes("belanja") ||
            accName.includes("persediaan") ||
            accName.includes("hpp") ||
            accName.includes("cost of");

          const lineDebit = Number(l.debit || l.debit_amount || 0);

          return isPurchaseAccount && lineDebit > 0;
        });

        if (purchaseLines.length > 0) {
          const tgl = entry.transaction_date;
          if (!groupedByDate[tgl]) groupedByDate[tgl] = [];

          purchaseLines.forEach((line: any) => {
            const lineDebit = Number(line.debit || line.debit_amount || 0);

            groupedByDate[tgl].push({
              id: line.id,
              journal_id: entry.id,
              description: entry.description,
              account_name: coaMap.get(line.account_code) || line.account_code,
              amount: lineDebit,
            });
            totalAll += lineDebit;
          });
        }
      });

      const groupedArray = Object.keys(groupedByDate)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
        .map((date) => ({
          date,
          items: groupedByDate[date],
          dailyTotal: groupedByDate[date].reduce(
            (sum, item) => sum + item.amount,
            0,
          ),
        }));

      setHistoryGrouped(groupedArray);
      setGrandTotalHistory(totalAll);
    } catch (error) {
      toast.error("Gagal memuat riwayat pembelian");
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const addLine = () =>
    setLines([
      ...lines,
      { id: Date.now(), description: "", account_code: "", amount: 0 },
    ]);
  const removeLine = (id: number) => {
    if (lines.length > 1) setLines(lines.filter((l) => l.id !== id));
  };
  const updateLine = (id: number, field: keyof ExpenseLine, value: any) =>
    setLines(lines.map((l) => (l.id === id ? { ...l, [field]: value } : l)));

  const handleSave = async () => {
    if (!selectedCashAccount) return toast.error("Pilih Sumber Dana (Kas)!");
    const validLines = lines.filter((l) => l.account_code && l.amount > 0);
    if (validLines.length === 0)
      return toast.error("Masukkan minimal 1 pembelian yang valid!");

    setIsSubmitting(true);
    const toastId = toast.loading("Menyimpan transaksi...");
    const totalExpense = validLines.reduce((sum, l) => sum + l.amount, 0);

    // Gabungkan nama barang agar tampil rapi di jurnal
    const itemDescriptions = validLines
      .map((l) => l.description)
      .filter((d) => d.trim() !== "")
      .join(", ");
    const finalDescription = itemDescriptions
      ? `Pembelian: ${itemDescriptions}`
      : "Pembelian Barang";

    // Format payload JSON untuk backend menggunakan debit & credit
    const journalLines = validLines.map((l) => ({
      account_code: l.account_code,
      debit: l.amount,
      credit: 0,
    }));
    journalLines.push({
      account_code: selectedCashAccount,
      debit: 0,
      credit: totalExpense,
    });

    const payload = {
      transaction_date: date,
      description: finalDescription,
      lines: journalLines,
    };

    try {
      await api.post("/manual-journals", payload);
      toast.success("Pembelian berhasil dicatat!", { id: toastId });
      setLines([
        { id: Date.now(), description: "", account_code: "", amount: 0 },
      ]);
      setActiveTab("history"); // Melompat ke halaman riwayat agar bos langsung bisa melihat datanya
    } catch (error) {
      toast.error("Gagal mencatat pembelian.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (journalId: number) => {
    if (
      !confirm(
        "Hapus catatan pembelian ini? Saldo kas akan dikembalikan secara otomatis.",
      )
    )
      return;
    const toastId = toast.loading("Menghapus...");
    try {
      await api.delete(`/journal-entries/${journalId}`);
      toast.success("Berhasil dihapus", { id: toastId });
      fetchHistory();
    } catch (error) {
      toast.error("Gagal menghapus", { id: toastId });
    }
  };

  const totalInputAmount = lines.reduce((sum, l) => sum + (l.amount || 0), 0);

  // Helper untuk format tanggal gaya Indonesia
  const formatDateIndo = (dateStr: string) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(dateStr).toLocaleDateString("id-ID", options);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-32">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* HEADER & TABS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <ShoppingBag className="text-rose-500" /> Catat Pembelian Harian
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Catat dan pantau seluruh riwayat belanja / pembelian barang per
              hari.
            </p>
          </div>

          <div className="flex bg-slate-200/50 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("history")}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all ${activeTab === "history" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <List size={18} /> Rekap per Hari
            </button>
            <button
              onClick={() => setActiveTab("input")}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all ${activeTab === "input" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Plus size={18} /> Catat Pembelian
            </button>
          </div>
        </div>

        {/* =========================================
            TAB 1: REKAP & RIWAYAT (BOS VIEW)
            ========================================= */}
        {activeTab === "history" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* FILTER & GRAND TOTAL */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                    Dari Tanggal
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:border-rose-400"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                    Sampai Tanggal
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:border-rose-400"
                  />
                </div>
                <button
                  onClick={fetchHistory}
                  className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold flex justify-center items-center gap-2"
                >
                  <Search size={18} /> Tampilkan
                </button>
              </div>

              <div className="lg:col-span-1 bg-gradient-to-br from-rose-500 to-pink-600 p-6 rounded-xl shadow-md text-white flex flex-col justify-center relative overflow-hidden">
                <ShoppingBag
                  className="absolute right-[-20px] bottom-[-20px] text-white/10"
                  size={120}
                />
                <span className="text-rose-100 text-sm font-semibold mb-1 relative z-10">
                  Total Belanja (Periode Ini)
                </span>
                <span className="text-3xl font-black relative z-10">
                  Rp {grandTotalHistory.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* LIST GROUPING PER HARI */}
            <div className="space-y-6">
              {isLoadingHistory ? (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                  Memuat data pembelian...
                </div>
              ) : historyGrouped.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200 font-medium">
                  Tidak ada data pembelian di rentang tanggal ini.
                </div>
              ) : (
                historyGrouped.map((group) => (
                  <div
                    key={group.date}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
                  >
                    {/* Header Hari */}
                    <div className="bg-slate-100/80 px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                        <Calendar size={20} className="text-rose-500" />
                        {formatDateIndo(group.date)}
                      </h3>
                      <div className="bg-rose-100 text-rose-700 px-3 py-1 rounded-md font-bold text-sm shadow-sm">
                        Total Hari Ini: Rp{" "}
                        {group.dailyTotal.toLocaleString("id-ID")}
                      </div>
                    </div>

                    {/* Tabel Item Hari Tersebut */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left whitespace-nowrap">
                        <thead className="text-xs text-slate-400 border-b border-slate-100">
                          <tr>
                            <th className="px-5 py-3 font-semibold w-12 text-center">
                              #
                            </th>
                            <th className="px-5 py-3 font-semibold">
                              Barang yang Dibeli
                            </th>
                            <th className="px-5 py-3 font-semibold">
                              Kategori Akun
                            </th>
                            <th className="px-5 py-3 font-semibold text-right">
                              Harga / Nominal
                            </th>
                            <th className="px-5 py-3 font-semibold text-center w-20">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-sm">
                          {group.items.map((item, idx) => (
                            <tr
                              key={item.id}
                              className="border-b border-slate-50 hover:bg-slate-50/50"
                            >
                              <td className="px-5 py-3 text-center text-slate-400 font-medium">
                                {idx + 1}
                              </td>
                              <td className="px-5 py-3 text-slate-800 font-bold whitespace-normal min-w-[200px]">
                                {item.description}
                              </td>
                              <td className="px-5 py-3 text-slate-500">
                                <span className="bg-slate-100 px-2 py-1 rounded text-xs">
                                  {item.account_name}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-rose-600 font-bold text-right text-[15px]">
                                Rp {item.amount.toLocaleString("id-ID")}
                              </td>
                              <td className="px-5 py-3 text-center">
                                <button
                                  onClick={() => handleDelete(item.journal_id)}
                                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                                  title="Hapus Pembelian Ini"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* =========================================
            TAB 2: CATAT PEMBELIAN (FORM INPUT)
            ========================================= */}
        {activeTab === "input" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                  Tanggal Beli
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:border-rose-400"
                  />
                  <Calendar
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                  Pakai Uang Dari (Kas/Bank)
                </label>
                <select
                  value={selectedCashAccount}
                  onChange={(e) => setSelectedCashAccount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:border-rose-400"
                >
                  <option value="" disabled>
                    -- Pilih Kas/Bank --
                  </option>
                  {cashAccounts.map((acc) => (
                    <option key={acc.account_code} value={acc.account_code}>
                      {acc.account_code} - {acc.account_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                <span className="font-bold text-slate-700 text-sm">
                  Rincian Barang
                </span>
              </div>
              <div className="p-4 space-y-4">
                {lines.map((line, index) => (
                  <div
                    key={line.id}
                    className="flex flex-col md:flex-row gap-3 items-start md:items-center bg-slate-50 p-3 rounded-lg border border-slate-100"
                  >
                    <span className="font-bold text-slate-400 w-6 text-center">
                      {index + 1}.
                    </span>
                    <div className="flex-1 w-full">
                      <input
                        type="text"
                        placeholder="Nama Barang (Mis: Beras 50kg, Minyak, dll)"
                        value={line.description}
                        onChange={(e) =>
                          updateLine(line.id, "description", e.target.value)
                        }
                        className="w-full text-[16px] px-3 py-2 bg-white border border-slate-200 rounded-md outline-none focus:border-rose-400"
                      />
                    </div>
                    <div className="flex-1 w-full">
                      <select
                        value={line.account_code}
                        onChange={(e) =>
                          updateLine(line.id, "account_code", e.target.value)
                        }
                        className="w-full text-[16px] px-3 py-2 bg-white border border-slate-200 rounded-md outline-none focus:border-rose-400"
                      >
                        <option value="" disabled>
                          Pilih Akun Pembelian...
                        </option>
                        {purchaseAccounts.map((acc) => (
                          <option
                            key={acc.account_code}
                            value={acc.account_code}
                          >
                            {acc.account_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-full md:w-48">
                      <CurrencyInput
                        value={line.amount}
                        onValueChange={(vals) =>
                          updateLine(line.id, "amount", vals.floatValue || 0)
                        }
                        className="w-full text-[16px] font-bold text-rose-600 px-3 py-2 bg-white border border-slate-200 rounded-md outline-none focus:border-rose-400 text-right"
                      />
                    </div>
                    <button
                      onClick={() => removeLine(line.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition self-end md:self-auto"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addLine}
                  className="flex items-center gap-2 text-rose-600 font-bold text-sm px-4 py-2 hover:bg-rose-50 rounded-lg transition"
                >
                  <Plus size={16} /> Tambah Barang Lain
                </button>
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 md:static bg-white border-t border-slate-200 p-4 md:rounded-xl md:shadow-sm md:border z-30">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-500 uppercase">
                    Total Nominal Pembelian
                  </span>
                  <span className="text-2xl font-black text-slate-800">
                    Rp {totalInputAmount.toLocaleString("id-ID")}
                  </span>
                </div>
                <button
                  onClick={handleSave}
                  disabled={isSubmitting || totalInputAmount === 0}
                  className="w-full md:w-auto bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-rose-200 transition transform active:scale-95"
                >
                  <Save size={20} /> Simpan Pembelian
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
