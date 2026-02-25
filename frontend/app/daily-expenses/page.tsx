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

interface Account {
  account_code: string;
  account_name: string;
}
interface ExpenseLine {
  id: number;
  qty: number | string;
  description: string;
  account_code: string;
  price: number | string;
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

      // 🔥 FILTER KETAT: Hanya akun berawalan 5 atau ada nama 'pembelian'
      const purchases = all.filter(
        (a) =>
          a.account_code.startsWith("5") ||
          a.account_name.toLowerCase().includes("pembelian"),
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

      // 🔥 TEKNIK BYPASS LIMIT PAGINATION SUPABASE 🔥
      // Sistem akan menarik data per blok 15 hari agar tidak pernah menabrak limit 1000 baris
      let currentStart = new Date(startDate);
      const finalEnd = new Date(endDate);
      let allData: any[] = [];

      while (currentStart <= finalEnd) {
        let currentEnd = new Date(currentStart);
        currentEnd.setDate(currentStart.getDate() + 15);
        if (currentEnd > finalEnd) currentEnd = new Date(finalEnd);

        const sDate = currentStart.toISOString().split("T")[0];
        const eDate = currentEnd.toISOString().split("T")[0];

        const res = await api.get(
          `/journal?start_date=${sDate}&end_date=${eDate}&limit=2000`,
        );
        if (res.data && Array.isArray(res.data)) {
          allData = [...allData, ...res.data];
        }

        currentStart.setDate(currentEnd.getDate() + 1);
      }

      // Menghapus duplikasi barangkali ada irisan tanggal
      const uniqueData = Array.from(
        new Map(allData.map((item) => [item.id, item])).values(),
      );

      const groupedByDate: Record<string, HistoryItem[]> = {};
      let totalAll = 0;

      uniqueData.forEach((entry: any) => {
        const purchaseLines = entry.journal_lines.filter((l: any) => {
          const rawName = coaMap.get(l.account_code) || "";
          const accName = String(rawName).toLowerCase();
          const isPurchaseAccount =
            l.account_code.startsWith("5") || accName.includes("pembelian");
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

  const updateLine = (id: number, field: keyof ExpenseLine, value: any) => {
    setLines(
      lines.map((l) => {
        if (l.id === id) {
          const updatedLine = { ...l, [field]: value };
          if (field === "qty" || field === "price") {
            const q = parseFloat(String(updatedLine.qty)) || 0;
            const p = parseFloat(String(updatedLine.price)) || 0;
            updatedLine.amount = q * p;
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
    const toastId = toast.loading("Mencatat rincian jurnal satu per satu...");

    try {
      // 🔥 1 JURNAL UNTUK SETIAP 1 BARANG DENGAN DESKRIPSI SUPER DETAIL 🔥
      for (const item of validLines) {
        const q = Number(item.qty);
        const p = Number(item.price);

        const payload = {
          transaction_date: date,
          // Contoh Hasil: "Pembelian: Beras Premium (Qty: 2.5 @ Rp 14.500)"
          description: `Pembelian: ${item.description.trim()} (Qty: ${q} @ Rp ${p.toLocaleString("id-ID")})`,
          lines: [
            { account_code: item.account_code, debit: item.amount, credit: 0 },
            {
              account_code: selectedCashAccount,
              debit: 0,
              credit: item.amount,
            },
          ],
        };
        await api.post("/manual-journals", payload);
      }

      toast.success("Seluruh belanja berhasil dicatat ke Jurnal!", {
        id: toastId,
      });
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
      fetchHistory();
    } catch (error) {
      toast.error("Gagal mencatat sebagian/seluruh pembelian.", {
        id: toastId,
      });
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

            <div className="space-y-6">
              {isLoadingHistory ? (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
                  Menarik data dari database...
                </div>
              ) : historyGrouped.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-white rounded-xl shadow-sm border border-slate-200">
                  Tidak ada pengeluaran pada periode ini.
                </div>
              ) : (
                historyGrouped.map((group) => (
                  <div
                    key={group.date}
                    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
                  >
                    <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                        <Calendar size={18} className="text-rose-500" />{" "}
                        {formatDateIndo(group.date)}
                      </h3>
                      <div className="bg-rose-100 text-rose-700 px-3 py-1 rounded-lg font-bold text-sm shadow-sm border border-rose-200">
                        Total: Rp {group.dailyTotal.toLocaleString("id-ID")}
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-white text-xs text-slate-400 border-b border-slate-100 uppercase tracking-wider">
                          <tr>
                            <th className="px-5 py-3 font-semibold">
                              Catatan Rinci
                            </th>
                            <th className="px-5 py-3 font-semibold">
                              Kategori Beban
                            </th>
                            <th className="px-5 py-3 font-semibold text-right">
                              Total Transaksi
                            </th>
                            <th className="px-5 py-3 font-semibold text-center w-20">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-50">
                          {group.items.map((item) => (
                            <tr
                              key={item.id}
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="px-5 py-3 text-slate-800 font-semibold flex items-center gap-2">
                                <FileText size={16} className="text-rose-400" />{" "}
                                {item.description}
                              </td>
                              <td className="px-5 py-3 text-slate-500">
                                <span className="bg-slate-100 border border-slate-200 px-2 py-1 rounded text-[11px] font-bold">
                                  {item.account_name}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-rose-600 font-black text-right">
                                Rp {item.amount.toLocaleString("id-ID")}
                              </td>
                              <td className="px-5 py-3 text-center">
                                <button
                                  onClick={() => handleDelete(item.journal_id)}
                                  className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Hapus Barang Ini"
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

        {/* TAB INPUT */}
        {activeTab === "input" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
                  Tanggal Beli
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                  <Calendar
                    size={18}
                    className="absolute left-3 top-3.5 text-slate-400"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
                  Pakai Uang Dari (Kas/Bank)
                </label>
                <select
                  value={selectedCashAccount}
                  onChange={(e) => setSelectedCashAccount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold outline-none focus:ring-2 focus:ring-rose-500/20 appearance-none"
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
              <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
                <span className="font-bold text-slate-700">
                  Rincian Barang & Kuantitas
                </span>
              </div>
              <div className="p-4 md:p-5 space-y-4">
                <div className="hidden md:flex gap-3 px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  <div className="w-6">#</div>
                  <div className="w-24 text-center">Qty</div>
                  <div className="flex-1">Nama Barang</div>
                  <div className="w-56">Kategori Akun</div>
                  <div className="w-40 text-right">Harga Satuan (Rp)</div>
                  <div className="w-40 text-right">Total Sub-Harga</div>
                  <div className="w-10"></div>
                </div>

                {lines.map((line, index) => (
                  <div
                    key={line.id}
                    className="flex flex-col md:flex-row gap-3 items-start md:items-center bg-white md:bg-transparent p-4 md:p-0 rounded-xl border md:border-none border-slate-200 shadow-sm md:shadow-none relative"
                  >
                    <span className="hidden md:block font-bold text-slate-300 w-6 text-center">
                      {index + 1}.
                    </span>

                    <div className="w-full md:w-24">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1.5 block">
                        Qty / Jumlah
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={line.qty}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          updateLine(line.id, "qty", e.target.value)
                        }
                        className="w-full text-center px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-rose-400 focus:bg-white font-bold text-slate-800 transition-colors"
                        placeholder="Mis: 1.5"
                      />
                    </div>

                    <div className="flex-1 w-full">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1.5 block">
                        Nama Barang
                      </label>
                      <input
                        type="text"
                        placeholder="Mis: Beras 50kg, Gas, dll"
                        value={line.description}
                        onChange={(e) =>
                          updateLine(line.id, "description", e.target.value)
                        }
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-rose-400 focus:bg-white font-semibold text-slate-800 transition-colors"
                      />
                    </div>

                    <div className="w-full md:w-56">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1.5 block">
                        Kategori Beban
                      </label>
                      <select
                        value={line.account_code}
                        onChange={(e) =>
                          updateLine(line.id, "account_code", e.target.value)
                        }
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-rose-400 focus:bg-white text-sm font-semibold text-slate-700 transition-colors appearance-none"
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

                    <div className="w-full md:w-40 relative">
                      <label className="md:hidden text-xs font-bold text-slate-500 mb-1.5 block">
                        Harga Satuan (Rp)
                      </label>
                      <span className="hidden md:block absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                        Rp
                      </span>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={line.price}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          updateLine(line.id, "price", e.target.value)
                        }
                        className="w-full pl-3 md:pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-rose-400 focus:bg-white font-bold text-slate-800 md:text-right transition-colors"
                        placeholder="0"
                      />
                    </div>

                    <div className="w-full md:w-40 md:text-right mt-2 md:mt-0">
                      <label className="md:hidden text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">
                        Total Sub-Harga
                      </label>
                      <div className="px-3 py-2 md:py-0 text-rose-600 font-black truncate text-lg md:text-base">
                        Rp {line.amount.toLocaleString("id-ID")}
                      </div>
                    </div>

                    <button
                      onClick={() => removeLine(line.id)}
                      className="absolute md:relative top-4 right-4 md:top-auto md:right-auto p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}

                <div className="pt-2">
                  <button
                    onClick={addLine}
                    className="flex items-center gap-2 text-slate-500 hover:text-rose-600 font-bold text-sm px-4 py-3 bg-slate-50 hover:bg-rose-50 border border-dashed border-slate-300 hover:border-rose-300 rounded-xl transition-all w-full md:w-auto justify-center"
                  >
                    <Plus size={16} /> Tambah Barang Lain
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-5 md:p-6 rounded-2xl shadow-[0_-5px_20px_rgba(0,0,0,0.02)] z-30 flex flex-col md:flex-row justify-between items-center gap-6 sticky bottom-4">
              <div className="flex flex-col text-center md:text-left w-full md:w-auto">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Total Keseluruhan
                </span>
                <span className="text-3xl md:text-4xl font-black text-slate-800">
                  Rp {totalInputAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <button
                onClick={handleSave}
                disabled={isSubmitting || totalInputAmount === 0}
                className="w-full md:w-auto bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 disabled:shadow-none text-white px-10 py-4 rounded-xl font-bold flex justify-center gap-2 shadow-lg shadow-rose-200 transition-all active:scale-95"
              >
                <Save size={20} /> Simpan Pengeluaran
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
