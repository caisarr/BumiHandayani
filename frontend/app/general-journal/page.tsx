"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Trash2, Save, ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";

type Account = { account_code: string; account_name: string };
type JournalRow = { account_code: string; debit: number; credit: number };

export default function GeneralJournalPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Form State
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [desc, setDesc] = useState("");
  const [rows, setRows] = useState<JournalRow[]>([
    { account_code: "", debit: 0, credit: 0 },
    { account_code: "", debit: 0, credit: 0 }, // Default 2 baris biar langsung enak
  ]);
  const [loading, setLoading] = useState(false);

  // Fetch Akun COA
  useEffect(() => {
    axios
      .get("http://localhost:8000/accounts")
      .then((res) => setAccounts(res.data))
      .catch((err) => alert("Gagal ambil data akun"));
  }, []);

  // Update Logic
  const updateRow = (index: number, field: keyof JournalRow, value: any) => {
    const newRows = [...rows];
    // @ts-ignore
    newRows[index][field] = value;

    // Logika UX: Jika isi Debit, Kredit jadi 0 (dan sebaliknya)
    if (field === "debit" && value > 0) newRows[index].credit = 0;
    if (field === "credit" && value > 0) newRows[index].debit = 0;

    setRows(newRows);
  };

  const addRow = () =>
    setRows([...rows, { account_code: "", debit: 0, credit: 0 }]);
  const removeRow = (index: number) =>
    setRows(rows.filter((_, i) => i !== index));

  // Hitung Total & Balance
  const totalDebit = rows.reduce((acc, r) => acc + (r.debit || 0), 0);
  const totalCredit = rows.reduce((acc, r) => acc + (r.credit || 0), 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  const handleSubmit = async () => {
    if (!desc) return alert("Deskripsi wajib diisi!");
    if (!isBalanced) return alert("Jurnal TIDAK BALANCE! Cek Debit & Kredit.");

    setLoading(true);
    try {
      await axios.post("http://localhost:8000/manual-journals", {
        transaction_date: date,
        description: desc,
        lines: rows,
      });
      alert("✅ Jurnal Berhasil Disimpan!");
      // Reset Form
      setDesc("");
      setRows([
        { account_code: "", debit: 0, credit: 0 },
        { account_code: "", debit: 0, credit: 0 },
      ]);
    } catch (error) {
      alert("❌ Gagal simpan. Pastikan semua akun dipilih.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden">
        {/* Header Orange */}
        <div className="bg-orange-600 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="bg-orange-700 p-2 rounded hover:bg-orange-500 transition"
            >
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold">Jurnal Umum Manual</h1>
          </div>
          <div className="text-right text-sm opacity-90">
            Catat transaksi non-penjualan <br /> (Gaji, Listrik, Modal, dll)
          </div>
        </div>

        <div className="p-8">
          {/* Form Header */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                className="w-full border p-2 rounded-lg"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Keterangan / Deskripsi
              </label>
              <input
                type="text"
                placeholder="Contoh: Bayar Tagihan Listrik Bulan Mei"
                className="w-full border p-2 rounded-lg"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
            </div>
          </div>

          {/* Tabel Jurnal */}
          <table className="w-full mb-6">
            <thead>
              <tr className="bg-gray-100 text-left text-sm text-gray-600 uppercase">
                <th className="p-3 w-1/2">Nama Akun</th>
                <th className="p-3 text-right">Debit</th>
                <th className="p-3 text-right">Kredit</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-2">
                    <select
                      className="w-full border p-2 rounded bg-white"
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
                      className="w-full border p-2 rounded text-right"
                      value={row.debit}
                      onChange={(e) =>
                        updateRow(idx, "debit", parseFloat(e.target.value) || 0)
                      }
                      onFocus={(e) => e.target.select()}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      className="w-full border p-2 rounded text-right"
                      value={row.credit}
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
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={addRow}
            className="flex items-center gap-2 text-orange-600 font-semibold mb-8 hover:bg-orange-50 px-4 py-2 rounded-lg transition"
          >
            <Plus size={18} /> Tambah Baris
          </button>

          {/* Footer Balance Check */}
          <div className="border-t pt-6 flex justify-between items-center bg-gray-50 p-4 rounded-xl">
            <div className="flex gap-8 text-sm">
              <div>
                <span className="block text-gray-500">Total Debit</span>
                <span className="font-bold text-lg">
                  Rp {totalDebit.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="block text-gray-500">Total Kredit</span>
                <span className="font-bold text-lg">
                  Rp {totalCredit.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Indikator Balance */}
              {!isBalanced ? (
                <div className="flex items-center gap-2 text-red-600 font-bold bg-red-100 px-4 py-2 rounded-lg">
                  <AlertCircle size={20} /> TIDAK BALANCE (Selisih:{" "}
                  {Math.abs(totalDebit - totalCredit).toLocaleString()})
                </div>
              ) : (
                <div className="text-green-600 font-bold bg-green-100 px-4 py-2 rounded-lg">
                  ✅ BALANCE
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={!isBalanced || loading}
                className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition"
              >
                <Save size={20} /> Simpan Jurnal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
