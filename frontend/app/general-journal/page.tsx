"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Save,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  FileText,
  Calendar,
  AlignLeft,
  Plus,
  Trash2,
  Calculator,
} from "lucide-react";
import Link from "next/link";
import SearchableSelect from "@/components/SearchableSelect";
import toast from "react-hot-toast";
import CurrencyInput from "@/components/CurrencyInput";

type Account = { account_code: string; account_name: string };
type JournalRow = { account_code: string; debit: number; credit: number };

export default function GeneralJournalPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  // Form State
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [desc, setDesc] = useState("");

  // Rows State (Default 2 baris)
  const [rows, setRows] = useState<JournalRow[]>([
    { account_code: "", debit: 0, credit: 0 },
    { account_code: "", debit: 0, credit: 0 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Fetch Akun COA saat load
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await api.get("/accounts");
        setAccounts(res.data);
      } catch (err) {
        console.error("Gagal load akun:", err);
        toast.error("Gagal memuat Chart of Accounts");
      } finally {
        setLoadingAccounts(false);
      }
    };
    fetchAccounts();
  }, []);

  // 2. Logic Update Baris
  const updateRow = (index: number, field: keyof JournalRow, value: any) => {
    const newRows = [...rows];
    // @ts-ignore
    newRows[index][field] = value;

    // UX Otomatis: Jika isi Debit, nol-kan Kredit (dan sebaliknya)
    if (field === "debit" && Number(value) > 0) newRows[index].credit = 0;
    if (field === "credit" && Number(value) > 0) newRows[index].debit = 0;

    setRows(newRows);
  };

  const addRow = () => {
    setRows([...rows, { account_code: "", debit: 0, credit: 0 }]);
  };

  const removeRow = (index: number) => {
    if (rows.length <= 2) {
      // Reset baris jika sisa 2 (karena jurnal minimal 2 kaki)
      const newRows = [...rows];
      newRows[index] = { account_code: "", debit: 0, credit: 0 };
      setRows(newRows);
      toast("Jurnal minimal memiliki 2 baris.", { icon: "ℹ️" });
    } else {
      setRows(rows.filter((_, i) => i !== index));
    }
  };

  // 3. Kalkulasi Balance
  const totalDebit = rows.reduce((acc, r) => acc + (r.debit || 0), 0);
  const totalCredit = rows.reduce((acc, r) => acc + (r.credit || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = diff < 1 && totalDebit > 0;

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);

  // 4. Submit Handler
  const handleSubmit = async () => {
    if (!desc.trim()) return toast.error("⚠️ Deskripsi wajib diisi!");
    if (!isBalanced) return toast.error("⚠️ Jurnal TIDAK BALANCE!");

    const invalidRow = rows.find(
      (r) => (r.debit > 0 || r.credit > 0) && !r.account_code,
    );
    if (invalidRow)
      return toast.error("⚠️ Pilih akun untuk baris yang memiliki nilai!");

    setIsSubmitting(true);
    const toastId = toast.loading("Menyimpan jurnal...");

    try {
      await api.post("/manual-journals", {
        transaction_date: date,
        description: desc,
        lines: rows,
      });
      toast.success("✅ Jurnal Berhasil Disimpan!", { id: toastId });

      // Reset Form
      setDesc("");
      setRows([
        { account_code: "", debit: 0, credit: 0 },
        { account_code: "", debit: 0, credit: 0 },
      ]);
    } catch (error: any) {
      const msg = error.response?.data?.detail || "Gagal menyimpan jurnal.";
      toast.error(`❌ Error: ${msg}`, { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const accountOptions = accounts.map((acc) => ({
    value: acc.account_code,
    label: `${acc.account_code} - ${acc.account_name}`,
  }));

  if (loadingAccounts) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={40} className="animate-spin text-indigo-600" />
          <p className="font-medium text-sm">Memuat Data Akuntansi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        {/* HEADER PAGE */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="bg-white border border-slate-200 p-2.5 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition shadow-sm"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 tracking-tight">
                <FileText className="text-indigo-600" /> Jurnal Umum Manual
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Input penyesuaian, koreksi, atau transaksi non-tunai.
              </p>
            </div>
          </div>

          <div
            className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold shadow-sm ${isBalanced ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-rose-50 border-rose-100 text-rose-700"}`}
          >
            {isBalanced ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {isBalanced ? "Jurnal Seimbang (Balance)" : "Tidak Seimbang"}
          </div>
        </div>

        {/* MAIN CARD */}
        <div className="bg-white shadow-xl shadow-slate-200/50 rounded-2xl border border-slate-200 overflow-visible">
          {/* 1. INFO HEADER (Tanggal & Keterangan) */}
          <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/30">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Input Tanggal */}
              <div className="md:col-span-3">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                  <Calendar size={14} /> Tanggal Transaksi
                </label>
                <input
                  type="date"
                  className="w-full border border-slate-300 bg-white p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800 font-bold transition shadow-sm hover:border-slate-400"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              {/* Input Deskripsi */}
              <div className="md:col-span-9">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1.5">
                  <AlignLeft size={14} /> Keterangan Jurnal
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Contoh: Penyesuaian stok opname bulan Januari atau Koreksi salah catat..."
                    className="w-full border border-slate-300 bg-white p-3 pl-4 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800 placeholder:text-slate-400 transition shadow-sm hover:border-slate-400"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. TABLE INPUT SECTION */}
          <div className="p-6 md:p-8">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-6 ring-1 ring-slate-100">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 pl-6 w-[45%]">Akun / COA</th>
                    <th className="p-4 w-[22%] text-right text-emerald-600">
                      Debit
                    </th>
                    <th className="p-4 w-[22%] text-right text-rose-600">
                      Kredit
                    </th>
                    <th className="p-4 w-[11%] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="group hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="p-3 pl-6 align-top">
                        <div className="relative z-10">
                          <SearchableSelect
                            options={accountOptions}
                            value={row.account_code}
                            onChange={(val) =>
                              updateRow(idx, "account_code", val)
                            }
                            placeholder="Cari Akun..."
                            className="w-full shadow-sm group-hover:border-slate-400 transition-colors"
                          />
                        </div>
                      </td>
                      <td className="p-3 align-top">
                        <CurrencyInput
                          className="w-full border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg text-right focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white outline-none font-mono text-sm font-bold text-slate-700 placeholder:font-normal placeholder:text-slate-300 transition-all shadow-sm"
                          value={row.debit}
                          onValueChange={(vals) =>
                            updateRow(idx, "debit", vals.floatValue || 0)
                          }
                          onFocus={(e: any) => e.target.select()}
                          placeholder="Rp 0"
                        />
                      </td>
                      <td className="p-3 align-top">
                        <CurrencyInput
                          className="w-full border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg text-right focus:ring-2 focus:ring-rose-500 focus:border-rose-500 focus:bg-white outline-none font-mono text-sm font-bold text-slate-700 placeholder:font-normal placeholder:text-slate-300 transition-all shadow-sm"
                          value={row.credit}
                          onValueChange={(vals) =>
                            updateRow(idx, "credit", vals.floatValue || 0)
                          }
                          onFocus={(e: any) => e.target.select()}
                          placeholder="Rp 0"
                        />
                      </td>
                      <td className="p-3 text-center align-top pt-3">
                        <button
                          onClick={() => removeRow(idx)}
                          className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-all"
                          title="Hapus Baris"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tombol Tambah */}
            <button
              onClick={addRow}
              className="flex items-center gap-2 text-indigo-600 text-sm font-bold hover:bg-indigo-50 px-5 py-3 rounded-xl transition border border-dashed border-indigo-200 hover:border-indigo-300 w-full justify-center group"
            >
              <Plus
                size={18}
                className="group-hover:scale-110 transition-transform"
              />{" "}
              Tambah Baris Akun
            </button>
          </div>

          {/* 3. FOOTER SUMMARY & ACTION */}
          <div className="p-6 md:p-8 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
            <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
              {/* Summary Box */}
              <div className="flex flex-col md:flex-row gap-0 md:gap-8 items-center bg-white px-8 py-5 rounded-2xl border border-slate-200 shadow-sm w-full xl:w-auto">
                <div className="w-full md:w-auto text-center md:text-left mb-4 md:mb-0 border-b md:border-b-0 border-slate-100 pb-4 md:pb-0">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Total Debit
                  </span>
                  <span
                    className={`font-mono text-xl font-black ${
                      isBalanced ? "text-emerald-600" : "text-slate-700"
                    }`}
                  >
                    {formatRupiah(totalDebit)}
                  </span>
                </div>

                <div className="hidden md:block h-10 w-px bg-slate-200"></div>

                <div className="w-full md:w-auto text-center md:text-left">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Total Kredit
                  </span>
                  <span
                    className={`font-mono text-xl font-black ${
                      isBalanced ? "text-emerald-600" : "text-slate-700"
                    }`}
                  >
                    {formatRupiah(totalCredit)}
                  </span>
                </div>
              </div>

              {/* Status & Save */}
              <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
                {/* Status Badge (Mobile visible) */}
                <div className="md:hidden flex items-center gap-2 mb-2 w-full justify-center">
                  {isBalanced ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-1 text-sm">
                      <CheckCircle2 size={16} /> Balance
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold flex items-center gap-1 text-sm">
                      <AlertCircle size={16} /> Tidak Balance (
                      {formatRupiah(diff)})
                    </span>
                  )}
                </div>

                {/* Indikator Selisih Jika Tidak Balance */}
                {!isBalanced && diff > 0 && (
                  <div className="hidden md:flex items-center gap-2 text-rose-600 bg-rose-50 px-4 py-2 rounded-lg border border-rose-100 animate-pulse">
                    <Calculator size={16} />
                    <span className="text-xs font-bold uppercase">
                      Selisih: {formatRupiah(diff)}
                    </span>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!isBalanced || isSubmitting || totalDebit === 0}
                  className="w-full md:w-auto bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white px-10 py-4 rounded-xl font-bold shadow-xl shadow-slate-200/50 hover:shadow-indigo-200 transition-all transform active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Save size={20} />
                  )}
                  {isSubmitting ? "Menyimpan..." : "SIMPAN JURNAL"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
