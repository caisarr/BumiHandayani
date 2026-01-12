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
} from "lucide-react";
import Link from "next/link";
// IMPORT COMPONENT BARU
import SearchableSelect from "@/components/SearchableSelect";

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
        alert("Gagal memuat Chart of Accounts. Cek koneksi backend.");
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

  // 4. Submit Handler
  const handleSubmit = async () => {
    if (!desc.trim()) return alert("⚠️ Deskripsi wajib diisi!");
    if (!isBalanced)
      return alert("⚠️ Jurnal TIDAK BALANCE! Mohon periksa kembali.");

    const emptyAccount = rows.find(
      (r) => (r.debit > 0 || r.credit > 0) && !r.account_code
    );
    if (emptyAccount)
      return alert("⚠️ Ada baris bernilai tapi Akun belum dipilih!");

    setIsSubmitting(true);
    try {
      await api.post("/manual-journals", {
        transaction_date: date,
        description: desc,
        lines: rows,
      });
      alert("✅ Jurnal Berhasil Disimpan!");

      setDesc("");
      setRows([
        { account_code: "", debit: 0, credit: 0 },
        { account_code: "", debit: 0, credit: 0 },
      ]);
    } catch (error: any) {
      const msg = error.response?.data?.detail || "Gagal menyimpan jurnal.";
      alert(`❌ Error: ${msg}`);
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
          <Loader2 size={40} className="animate-spin text-rose-500" />
          <p className="font-medium text-sm">Memuat Akun...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        {/* HEADER SIMPLE */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="bg-white border border-slate-200 p-2.5 rounded-xl hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              Jurnal Umum
            </h1>
            <p className="text-slate-500 text-sm">
              Input transaksi manual (Memorial, Penyesuaian, Beban)
            </p>
          </div>
        </div>

        {/* CONTAINER UTAMA: Ubah overflow-hidden menjadi overflow-visible */}
        <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-visible">
          {/* Form Input Header */}
          <div className="p-6 md:p-8 border-b border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  Tanggal
                </label>
                <input
                  type="date"
                  className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none text-slate-800 font-medium"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  Keterangan / Deskripsi
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Penyusutan Aset Bulan Ini..."
                  className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none text-slate-800"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Tabel Input Jurnal */}
          <div className="p-6 md:p-8 bg-slate-50/50">
            {/* CONTAINER TABEL: overflow-visible agar dropdown tidak terpotong */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-visible shadow-sm mb-6">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 w-[40%]">Akun / COA</th>
                    <th className="p-4 w-[25%] text-right">Debit</th>
                    <th className="p-4 w-[25%] text-right">Kredit</th>
                    <th className="p-4 w-[10%] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="group hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-3 align-top">
                        {/* GUNAKAN SEARCHABLE SELECT DI SINI */}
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
                        <input
                          type="number"
                          className="w-full border border-slate-300 p-2.5 rounded-lg text-right focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm font-bold text-slate-700 placeholder:font-normal"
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
                      </td>
                      <td className="p-3 align-top">
                        <input
                          type="number"
                          className="w-full border border-slate-300 p-2.5 rounded-lg text-right focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm font-bold text-slate-700 placeholder:font-normal"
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
                      </td>
                      <td className="p-3 text-center align-top pt-4">
                        <button
                          onClick={() => removeRow(idx)}
                          className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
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
              className="flex items-center gap-2 text-rose-600 text-sm font-bold hover:bg-rose-50 px-4 py-2.5 rounded-lg transition border border-dashed border-rose-300 hover:border-rose-400"
            >
              <Plus size={16} /> Tambah Baris Baru
            </button>
          </div>

          {/* Footer Balance Check & Action */}
          <div className="p-6 md:p-8 border-t border-slate-200 bg-white">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              {/* Indikator Balance */}
              <div className="flex gap-8 items-center bg-slate-50 px-6 py-3 rounded-xl border border-slate-200 w-full md:w-auto">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Total Debit
                  </span>
                  <span
                    className={`font-mono text-lg font-bold ${
                      isBalanced ? "text-slate-700" : "text-red-500"
                    }`}
                  >
                    {totalDebit.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-300"></div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Total Kredit
                  </span>
                  <span
                    className={`font-mono text-lg font-bold ${
                      isBalanced ? "text-slate-700" : "text-red-500"
                    }`}
                  >
                    {totalCredit.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                {!isBalanced ? (
                  <div className="flex items-center gap-2 text-red-600 text-sm font-bold px-4 py-2 rounded-lg bg-red-50 border border-red-100 w-full md:w-auto justify-center">
                    <AlertCircle size={18} />
                    TIDAK BALANCE ({diff.toLocaleString("id-ID")})
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm font-bold px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-100 w-full md:w-auto justify-center">
                    <CheckCircle size={18} />
                    BALANCE
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!isBalanced || isSubmitting || totalDebit === 0}
                  className="w-full md:w-auto bg-slate-900 hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-slate-200 flex items-center justify-center gap-2 transition-all"
                >
                  {isSubmitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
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
