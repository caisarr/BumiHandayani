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
  FileText,
} from "lucide-react";
import { api } from "@/lib/axios";
import toast from "react-hot-toast";
import CurrencyInput from "@/components/CurrencyInput";

interface Account {
  account_code: string;
  account_name: string;
}
// TAMBAHAN: Qty dan Price di state baris pengeluaran
interface ExpenseLine {
  id: number;
  qty: number;
  description: string;
  account_code: string;
  price: number;
  amount: number;
}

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

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);
  const [purchaseAccounts, setPurchaseAccounts] = useState<Account[]>([]);
  const [selectedCashAccount, setSelectedCashAccount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // DEFAULT: Qty = 1
  const [lines, setLines] = useState<ExpenseLine[]>([
    {
      id: Date.now(),
      qty: 1,
      description: "",
      account_code: "",
      price: 0,
      amount: 0,
    },
  ]);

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
    if (activeTab === "history") fetchHistory();
  }, [activeTab, startDate, endDate]);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      const all: Account[] = res.data;
      const cash = all.filter((a) => a.account_code.startsWith("1"));
      const purchases = all.filter(
        (a) =>
          a.account_code.startsWith("5") ||
          a.account_code.startsWith("6") ||
          a.account_code.startsWith("9") ||
          a.account_name.toLowerCase().includes("pembelian") ||
          a.account_name.toLowerCase().includes("belanja") ||
          a.account_name.toLowerCase().includes("operasional"),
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
        const purchaseLines = entry.journal_lines.filter((l: any) => {
          const rawName = coaMap.get(l.account_code) || "";
          const accName = String(rawName).toLowerCase();
          const isPurchaseAccount =
            l.account_code.startsWith("5") ||
            l.account_code.startsWith("6") ||
            l.account_code.startsWith("9") ||
            accName.includes("pembelian") ||
            accName.includes("belanja") ||
            accName.includes("operasional");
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
      {
        id: Date.now(),
        qty: 1,
        description: "",
        account_code: "",
        price: 0,
        amount: 0,
      },
    ]);
  const removeLine = (id: number) => {
    if (lines.length > 1) setLines(lines.filter((l) => l.id !== id));
  };

  // FUNGSI PERHITUNGAN OTOMATIS QTY x HARGA SATUAN
  const updateLine = (id: number, field: keyof ExpenseLine, value: any) => {
    setLines(
      lines.map((l) => {
        if (l.id === id) {
          const updatedLine = { ...l, [field]: value };
          // Hitung ulang amount jika qty atau price berubah
          if (field === "qty" || field === "price") {
            updatedLine.amount =
              (updatedLine.qty || 0) * (updatedLine.price || 0);
          }
          return updatedLine;
        }
        return l;
      }),
    );
  };

  const handleSave = async () => {
    if (!selectedCashAccount) return toast.error("Pilih Sumber Dana (Kas)!");
    const validLines = lines.filter((l) => l.account_code && l.amount > 0);
    if (validLines.length === 0)
      return toast.error("Masukkan minimal 1 barang yang valid!");

    setIsSubmitting(true);
    const toastId = toast.loading("Menyimpan transaksi...");
    const totalExpense = validLines.reduce((sum, l) => sum + l.amount, 0);

    // FORMAT DESKRIPSI CANGGIH: Menyertakan Qty dalam jurnal agar bos bisa baca rinci
    // Contoh Hasil: "Pembelian: [2x] Beras 50kg, [5x] Gas 3kg"
    const itemDescriptions = validLines
      .map((l) => `[${l.qty}x] ${l.description}`)
      .filter((d) => d.trim() !== "")
      .join(", ");
    const finalDescription = itemDescriptions
      ? `Pembelian: ${itemDescriptions}`
      : "Pembelian Barang";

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
        {
          id: Date.now(),
          qty: 1,
          description: "",
          account_code: "",
          price: 0,
          amount: 0,
        },
      ]);
      setActiveTab("history");
    } catch (error) {
      toast.error("Gagal mencatat pembelian.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (journalId: number) => {
    if (!confirm("Hapus catatan pembelian ini? Saldo kas akan dikembalikan."))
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
  const formatDateIndo = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-32">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <ShoppingBag className="text-rose-500" /> Catat Pembelian Harian
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Catat detail riwayat belanja lengkap dengan kuantitas dan harga.
            </p>
          </div>
          <div className="flex bg-slate-200/50 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("history")}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all ${activeTab === "history" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <List size={18} /> Rekap per Hari
            </button>
            <button
              onClick={() => setActiveTab("input")}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-md font-bold text-sm transition-all ${activeTab === "input" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Plus size={18} /> Form Belanja
            </button>
          </div>
        </div>

        {activeTab === "history" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Filter & Grand Total (Sama seperti sebelumnya) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                    Dari
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                    Sampai
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none"
                  />
                </div>
                <button
                  onClick={fetchHistory}
                  className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white px-6 py-2 rounded-lg font-bold flex justify-center items-center gap-2"
                >
                  <Search size={18} /> Tampilkan
                </button>
              </div>
              <div className="lg:col-span-1 bg-gradient-to-br from-rose-500 to-pink-600 p-6 rounded-xl shadow-md text-white flex flex-col justify-center">
                <span className="text-rose-100 text-sm font-semibold mb-1">
                  Total Belanja (Periode)
                </span>
                <span className="text-3xl font-black">
                  Rp {grandTotalHistory.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* List Grouping Per Hari */}
            <div className="space-y-6">
              {isLoadingHistory ? (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl">
                  Memuat...
                </div>
              ) : historyGrouped.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl">
                  Tidak ada data.
                </div>
              ) : (
                historyGrouped.map((group) => (
                  <div
                    key={group.date}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
                  >
                    <div className="bg-slate-100/80 px-5 py-4 border-b border-slate-200 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                        <Calendar size={20} className="text-rose-500" />{" "}
                        {formatDateIndo(group.date)}
                      </h3>
                      <div className="bg-rose-100 text-rose-700 px-3 py-1 rounded-md font-bold text-sm">
                        Total: Rp {group.dailyTotal.toLocaleString("id-ID")}
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left whitespace-nowrap">
                        <thead className="text-xs text-slate-400 border-b border-slate-100">
                          <tr>
                            <th className="px-5 py-3 font-semibold">
                              Catatan Rinci (Barang & Qty)
                            </th>
                            <th className="px-5 py-3 font-semibold">
                              Kategori
                            </th>
                            <th className="px-5 py-3 font-semibold text-right">
                              Total Transaksi
                            </th>
                            <th className="px-5 py-3 font-semibold text-center w-20">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-sm">
                          {group.items.map((item) => (
                            <tr
                              key={item.id}
                              className="border-b border-slate-50 hover:bg-slate-50/50"
                            >
                              <td className="px-5 py-3 text-slate-800 font-bold flex items-center gap-2">
                                <FileText size={16} className="text-rose-400" />{" "}
                                {item.description}
                              </td>
                              <td className="px-5 py-3 text-slate-500">
                                <span className="bg-slate-100 px-2 py-1 rounded text-xs">
                                  {item.account_name}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-rose-600 font-bold text-right">
                                Rp {item.amount.toLocaleString("id-ID")}
                              </td>
                              <td className="px-5 py-3 text-center">
                                <button
                                  onClick={() => handleDelete(item.journal_id)}
                                  className="p-1.5 text-slate-400 hover:text-red-500 rounded"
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

        {/* TAB INPUT (BARU: DENGAN QTY & HARGA SATUAN) */}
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
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none"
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
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none"
                >
                  <option value="" disabled>
                    -- Pilih Kas --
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
              <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                <span className="font-bold text-slate-700 text-sm">
                  Rincian Barang & Qty
                </span>
              </div>
              <div className="p-4 space-y-4">
                {/* HEADER TABEL INPUT */}
                <div className="hidden md:flex gap-3 px-3 text-xs font-bold text-slate-400 uppercase">
                  <div className="w-6">#</div>
                  <div className="w-20 text-center">Qty</div>
                  <div className="flex-1">Nama Barang</div>
                  <div className="w-48">Kategori Akun</div>
                  <div className="w-40 text-right">Harga Satuan</div>
                  <div className="w-40 text-right">Total</div>
                  <div className="w-8"></div>
                </div>

                {lines.map((line, index) => (
                  <div
                    key={line.id}
                    className="flex flex-col md:flex-row gap-3 items-start md:items-center bg-slate-50 p-3 rounded-lg border border-slate-100"
                  >
                    <span className="font-bold text-slate-400 w-6 text-center">
                      {index + 1}.
                    </span>

                    {/* INPUT QTY */}
                    <div className="w-full md:w-20">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">
                        Qty
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={line.qty}
                        onChange={(e) =>
                          updateLine(
                            line.id,
                            "qty",
                            parseInt(e.target.value) || 0,
                          )
                        }
                        className="w-full text-center px-3 py-2 border border-slate-200 rounded-md outline-none focus:border-rose-400 font-bold text-slate-700"
                      />
                    </div>

                    {/* INPUT NAMA BARANG */}
                    <div className="flex-1 w-full">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">
                        Nama Barang
                      </label>
                      <input
                        type="text"
                        placeholder="Mis: Beras 50kg"
                        value={line.description}
                        onChange={(e) =>
                          updateLine(line.id, "description", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-md outline-none focus:border-rose-400"
                      />
                    </div>

                    {/* INPUT KATEGORI */}
                    <div className="w-full md:w-48">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">
                        Kategori Akun
                      </label>
                      <select
                        value={line.account_code}
                        onChange={(e) =>
                          updateLine(line.id, "account_code", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-md outline-none focus:border-rose-400 text-sm"
                      >
                        <option value="" disabled>
                          Pilih Kategori...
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

                    {/* INPUT HARGA SATUAN */}
                    <div className="w-full md:w-40">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">
                        Harga Satuan (Rp)
                      </label>
                      <CurrencyInput
                        value={line.price}
                        onValueChange={(vals) =>
                          updateLine(line.id, "price", vals.floatValue || 0)
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-md outline-none focus:border-rose-400 text-right font-medium"
                      />
                    </div>

                    {/* TEXT TOTAL (AUTO) */}
                    <div className="w-full md:w-40 text-right">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">
                        Total Sub-Harga
                      </label>
                      <div className="px-3 py-2 bg-slate-200/50 rounded-md text-rose-700 font-black truncate">
                        Rp {line.amount.toLocaleString("id-ID")}
                      </div>
                    </div>

                    <button
                      onClick={() => removeLine(line.id)}
                      className="p-2 text-slate-400 hover:text-red-500 rounded-md"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addLine}
                  className="flex items-center gap-2 text-rose-600 font-bold text-sm px-4 py-2 hover:bg-rose-50 rounded-lg"
                >
                  <Plus size={16} /> Tambah Barang Lain
                </button>
              </div>
            </div>

            <div className="bg-white border-t border-slate-200 p-4 rounded-xl shadow-sm z-30 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Total Pengeluaran & Qty
                </span>
                <span className="text-2xl font-black text-slate-800">
                  Rp {totalInputAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <button
                onClick={handleSave}
                disabled={isSubmitting || totalInputAmount === 0}
                className="w-full md:w-auto bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white px-8 py-3 rounded-xl font-bold flex gap-2"
              >
                <Save size={20} /> Simpan Pembelian
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
