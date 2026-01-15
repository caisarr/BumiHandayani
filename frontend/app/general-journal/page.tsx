"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  Loader2,
  FileText,
  Calendar,
  AlignLeft,
} from "lucide-react";
import Link from "next/link";
import SearchableSelect from "@/components/SearchableSelect";
import toast from "react-hot-toast"; // 1. Import Toast

type Account = { account_code: string; account_name: string };
type JournalRow = { account_code: string; debit: number; credit: number };

export default function GeneralJournalPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  // Form State
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [desc, setDesc] = useState("");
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

  const addRow = () =>
    setRows([...rows, { account_code: "", debit: 0, credit: 0 }]);

  const removeRow = (index: number) => {
    if (rows.length > 2) {
      setRows(rows.filter((_, i) => i !== index));
    } else {
      updateRow(index, "account_code", "");
      updateRow(index, "debit", 0);
      updateRow(index, "credit", 0);
    }
  };

  // 3. Kalkulasi
  const totalDebit = rows.reduce((acc, r) => acc + (r.debit || 0), 0);
  const totalCredit = rows.reduce((acc, r) => acc + (r.credit || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = diff < 1 && totalDebit > 0;

  // Helper Format Rupiah
  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);

  // 4. Submit Handler
  const handleSubmit = async () => {
    if (!desc.trim()) return toast.error("⚠️ Deskripsi wajib diisi!");
    if (!isBalanced)
      return toast.error("⚠️ Jurnal TIDAK BALANCE! Mohon periksa kembali.");

    const emptyAccount = rows.find(
      (r) => (r.debit > 0 || r.credit > 0) && !r.account_code
    );
    if (emptyAccount)
      return toast.error("⚠️ Ada baris bernilai tapi Akun belum dipilih!");

    setIsSubmitting(true);
    const toastId = toast.loading("Menyimpan jurnal...");

    try {
      await api.post("/manual-journals", {
        transaction_date: date,
        description: desc,
        lines: rows,
      });
      toast.success("✅ Jurnal Berhasil Disimpan!", { id: toastId });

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

  // SIAPKAN DATA UNTUK DROPDOWN
  const accountOptions = accounts.map((acc) => ({
    value: acc.account_code,
    label: `${acc.account_code} - ${acc.account_name}`,
  }));

  if (loadingAccounts) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={40} className="animate-spin text-blue-500" />
          <p className="font-medium text-sm">Memuat Chart of Accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="bg-white border border-slate-200 p-2.5 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="text-blue-600" /> Jurnal Umum
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Input manual untuk penyesuaian, koreksi, atau transaksi non-tunai.
            </p>
          </div>
        </div>

        {/* MAIN CARD */}
        <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-visible">
          {/* 1. SECTION HEADER (TANGGAL & DESKRIPSI) */}
          <div className="p-6 md:p-8 border-b border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Tanggal */}
              <div className="md:col-span-4">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
                  <Calendar size={14} /> Tanggal Transaksi
                </label>
                <input
                  type="date"
                  className="w-full border border-slate-300 bg-slate-50 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 font-bold"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              {/* Deskripsi */}
              <div className="md:col-span-8">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1">
                  <AlignLeft size={14} /> Keterangan Jurnal
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Penyesuaian stok opname bulan Januari..."
                  className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder:text-slate-400"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 2. SECTION TABLE INPUT */}
          <div className="p-6 md:p-8 bg-slate-50/50">
            <div className="bg-white rounded-xl border border-slate-200 overflow-visible shadow-sm mb-6">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 w-[45%]">Akun / COA</th>
                    <th className="p-4 w-[22%] text-right">Debit</th>
                    <th className="p-4 w-[22%] text-right">Kredit</th>
                    <th className="p-4 w-[11%] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="group hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-3 align-top">
                        <SearchableSelect
                          options={accountOptions}
                          value={row.account_code}
                          onChange={(val) =>
                            updateRow(idx, "account_code", val)
                          }
                          placeholder="-- Pilih Akun --"
                        />
                      </td>
                      <td className="p-3 align-top">
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-slate-400 text-xs font-bold">
                            Rp
                          </span>
                          <input
                            type="number"
                            className="w-full border border-slate-300 p-2 pl-8 rounded-lg text-right focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm font-bold text-slate-700 placeholder:font-normal bg-white"
                            value={row.debit || ""}
                            placeholder="0"
                            onChange={(e) =>
                              updateRow(
                                idx,
                                "debit",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            onFocus={(e) => e.target.select()}
                          />
                        </div>
                      </td>
                      <td className="p-3 align-top">
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-slate-400 text-xs font-bold">
                            Rp
                          </span>
                          <input
                            type="number"
                            className="w-full border border-slate-300 p-2 pl-8 rounded-lg text-right focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm font-bold text-slate-700 placeholder:font-normal bg-white"
                            value={row.credit || ""}
                            placeholder="0"
                            onChange={(e) =>
                              updateRow(
                                idx,
                                "credit",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            onFocus={(e) => e.target.select()}
                          />
                        </div>
                      </td>
                      <td className="p-3 text-center align-top pt-3">
                        <button
                          onClick={() => removeRow(idx)}
                          className="text-slate-300 hover:text-red-500 bg-transparent hover:bg-red-50 p-2 rounded-lg transition-colors"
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

            <button
              onClick={addRow}
              className="flex items-center gap-2 text-blue-600 text-sm font-bold hover:bg-blue-50 px-4 py-2.5 rounded-xl transition border border-dashed border-blue-300 hover:border-blue-400 w-full md:w-auto justify-center"
            >
              <Plus size={16} /> Tambah Baris Akun
            </button>
          </div>

          {/* 3. FOOTER BALANCE & ACTIONS */}
          <div className="p-6 md:p-8 border-t border-slate-200 bg-white rounded-b-2xl">
            <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
              {/* Summary Balance */}
              <div className="flex flex-col md:flex-row gap-0 md:gap-8 items-center bg-slate-50 px-6 py-4 rounded-xl border border-slate-200 w-full xl:w-auto">
                <div className="w-full md:w-auto text-center md:text-left mb-4 md:mb-0 border-b md:border-b-0 border-slate-200 pb-4 md:pb-0">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Total Debit
                  </span>
                  <span
                    className={`font-mono text-xl font-bold ${
                      isBalanced ? "text-slate-700" : "text-red-500"
                    }`}
                  >
                    {formatRupiah(totalDebit)}
                  </span>
                </div>

                <div className="hidden md:block h-10 w-px bg-slate-300"></div>

                <div className="w-full md:w-auto text-center md:text-left">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Total Kredit
                  </span>
                  <span
                    className={`font-mono text-xl font-bold ${
                      isBalanced ? "text-slate-700" : "text-red-500"
                    }`}
                  >
                    {formatRupiah(totalCredit)}
                  </span>
                </div>
              </div>

              {/* Status & Save Button */}
              <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
                {/* Status Badge */}
                <div
                  className={`flex items-center gap-3 px-5 py-3 rounded-xl border w-full md:w-auto justify-center ${
                    isBalanced
                      ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                      : "bg-rose-50 border-rose-100 text-rose-700"
                  }`}
                >
                  {isBalanced ? (
                    <CheckCircle size={24} />
                  ) : (
                    <AlertCircle size={24} />
                  )}
                  <div>
                    <p className="text-xs font-bold uppercase opacity-80">
                      Status Jurnal
                    </p>
                    <p className="font-bold text-sm">
                      {isBalanced
                        ? "BALANCE (SEIMBANG)"
                        : `SELISIH: ${formatRupiah(diff)}`}
                    </p>
                  </div>
                </div>

                {/* Save Button */}
                <button
                  onClick={handleSubmit}
                  disabled={!isBalanced || isSubmitting || totalDebit === 0}
                  className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-100 flex items-center justify-center gap-2 transition-all transform active:scale-95"
                >
                  {isSubmitting ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Save size={20} />
                  )}
                  {isSubmitting ? "Menyimpan..." : "Simpan Jurnal"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
