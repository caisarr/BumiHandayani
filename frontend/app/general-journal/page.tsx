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
} from "lucide-react";
import Link from "next/link";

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
      // Reset baris jika cuma sisa sedikit, jangan dihapus habis
      updateRow(index, "account_code", "");
      updateRow(index, "debit", 0);
      updateRow(index, "credit", 0);
    }
  };

  // 3. Kalkulasi
  const totalDebit = rows.reduce((acc, r) => acc + (r.debit || 0), 0);
  const totalCredit = rows.reduce((acc, r) => acc + (r.credit || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  // Balance jika selisih < 1 rupiah dan total > 0
  const isBalanced = diff < 1 && totalDebit > 0;

  // 4. Submit Handler
  const handleSubmit = async () => {
    // Validasi Frontend
    if (!desc.trim()) return alert("⚠️ Deskripsi wajib diisi!");
    if (!isBalanced)
      return alert("⚠️ Jurnal TIDAK BALANCE! Mohon periksa kembali.");

    // Cek kelengkapan akun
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

      // Reset Form Total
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

  if (loadingAccounts)
    return <div className="p-10 text-center">Memuat Data Akun...</div>;

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden border border-slate-200">
        {/* Header Biru Khas POS */}
        <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="bg-slate-700 p-2 rounded-full hover:bg-slate-600 transition"
              title="Kembali ke Dashboard"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-xl font-bold">Jurnal Umum Manual</h1>
              <p className="text-slate-400 text-xs mt-1">
                Input Transaksi Non-Kasir (Beban, Modal, Penyesuaian)
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {/* Form Input Header */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 bg-slate-50 p-6 rounded-lg border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                Tanggal Transaksi
              </label>
              <input
                type="date"
                className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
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
                placeholder="Contoh: Pembayaran Listrik PLN Bulan Januari..."
                className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </div>
          </div>

          {/* Tabel Input Jurnal */}
          <div className="overflow-x-auto">
            <table className="w-full mb-6 min-w-[600px]">
              <thead>
                <tr className="bg-slate-100 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="p-3 w-[40%] rounded-l-lg">Akun Akuntansi</th>
                  <th className="p-3 w-[25%] text-right">Debit (Rp)</th>
                  <th className="p-3 w-[25%] text-right">Kredit (Rp)</th>
                  <th className="p-3 w-[10%] rounded-r-lg"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-2">
                      <select
                        className="w-full border border-slate-300 p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                        value={row.account_code}
                        onChange={(e) =>
                          updateRow(idx, "account_code", e.target.value)
                        }
                      >
                        <option value="">-- Pilih Akun --</option>
                        {accounts.map((a) => (
                          <option key={a.account_code} value={a.account_code}>
                            {a.account_code} - {a.account_name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        className="w-full border border-slate-300 p-2 rounded text-right focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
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
                    <td className="p-2">
                      <input
                        type="number"
                        className="w-full border border-slate-300 p-2 rounded text-right focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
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
                    <td className="p-2 text-center">
                      <button
                        onClick={() => removeRow(idx)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-2"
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
            className="flex items-center gap-2 text-blue-600 text-sm font-bold hover:bg-blue-50 px-4 py-2 rounded-lg transition mb-8"
          >
            <Plus size={16} /> TAMBAH BARIS
          </button>

          {/* Footer Balance Check & Action */}
          <div className="border-t-2 border-slate-100 pt-6 flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Indikator Balance */}
            <div className="flex gap-8 bg-slate-50 px-6 py-4 rounded-lg border border-slate-200 w-full md:w-auto">
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase">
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
              <div className="border-l border-slate-300 mx-2"></div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase">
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

            <div className="flex flex-col items-end gap-2 w-full md:w-auto">
              {!isBalanced ? (
                <div className="flex items-center gap-2 text-red-600 text-sm font-bold bg-red-50 px-4 py-2 rounded border border-red-100 w-full justify-center md:justify-end">
                  <AlertCircle size={18} />
                  TIDAK BALANCE (Selisih: {diff.toLocaleString("id-ID")})
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-600 text-sm font-bold bg-green-50 px-4 py-2 rounded border border-green-100 w-full justify-center md:justify-end">
                  <CheckCircle size={18} />
                  BALANCE / SEIMBANG
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={!isBalanced || isSubmitting || totalDebit === 0}
                className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-bold shadow-lg flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
              >
                <Save size={18} />
                {isSubmitting ? "Menyimpan..." : "SIMPAN JURNAL"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
