"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Save,
  Trash2,
  FileUp,
  RefreshCw,
  FileText,
} from "lucide-react";
import { api } from "@/lib/axios";
import toast from "react-hot-toast";
import CurrencyInput from "@/components/CurrencyInput";

interface Account {
  account_code: string;
  account_name: string;
}
interface AIJournalRow {
  transaction_date: string;
  description: string;
  debit_account_code: string;
  credit_account_code: string;
  amount: number;
}

export default function AutoJournalPage() {
  const [coa, setCoa] = useState<Account[]>([]);
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);
  const [selectedBank, setSelectedBank] = useState("");

  // STATE BARU UNTUK PILIHAN MODE
  const [analysisMode, setAnalysisMode] = useState("all");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parsedData, setParsedData] = useState<AIJournalRow[]>([]);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      const all: Account[] = res.data;
      setCoa(all);
      const cash = all.filter((a) => a.account_code.startsWith("1"));
      setCashAccounts(cash);
      if (cash.length > 0) setSelectedBank(cash[0].account_code);
    } catch (error) {
      toast.error("Gagal memuat Daftar Akun");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type !== "application/pdf") {
        return toast.error("Hanya menerima file PDF e-Statement!");
      }
      setSelectedFile(file);
    }
  };

  const handleAnalyzeFile = async () => {
    if (!selectedBank) return toast.error("Pilih Akun Kas/Bank dulu!");
    if (!selectedFile)
      return toast.error("Silakan upload file e-Statement PDF!");

    setIsAnalyzing(true);
    const toastId = toast.loading(
      "AI sedang membaca dan mencocokkan mutasi Anda...",
    );

    try {
      const formData = new FormData();
      formData.append("bank_account_code", selectedBank);
      formData.append("analysis_mode", analysisMode); // MENGIRIM MODE KE BACKEND
      formData.append("file", selectedFile);

      const res = await api.post("/auto-journal/analyze-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data && res.data.data) {
        setParsedData(res.data.data);
        toast.success("Berhasil! Silakan periksa hasil bacaan AI.", {
          id: toastId,
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Gagal dianalisis oleh AI", {
        id: toastId,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateRow = (index: number, field: keyof AIJournalRow, value: any) => {
    const newData = [...parsedData];
    newData[index] = { ...newData[index], [field]: value };
    setParsedData(newData);
  };

  const removeRow = (index: number) => {
    setParsedData(parsedData.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (parsedData.length === 0)
      return toast.error("Tidak ada data untuk disimpan.");

    for (let i = 0; i < parsedData.length; i++) {
      const row = parsedData[i];
      if (
        !row.debit_account_code ||
        !row.credit_account_code ||
        row.amount <= 0
      ) {
        return toast.error(`Baris ke-${i + 1} belum lengkap atau nominal 0!`);
      }
    }

    setIsSubmitting(true);
    const toastId = toast.loading(
      `Menyimpan ${parsedData.length} transaksi...`,
    );

    try {
      for (const row of parsedData) {
        // SUDAH DIPERBAIKI: Menggunakan 'debit' dan 'credit' agar tidak error 422
        const payload = {
          transaction_date: row.transaction_date,
          description: row.description,
          lines: [
            {
              account_code: row.debit_account_code,
              debit: row.amount,
              credit: 0,
            },
            {
              account_code: row.credit_account_code,
              debit: 0,
              credit: row.amount,
            },
          ],
        };
        await api.post("/manual-journals", payload);
      }

      toast.success("Semua transaksi berhasil dijurnal!", { id: toastId });
      setParsedData([]);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      toast.error("Gagal menyimpan beberapa transaksi.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalAmount = parsedData.reduce(
    (sum, row) => sum + (row.amount || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-32">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Sparkles className="text-purple-500" size={32} /> Auto-Jurnal AI
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Unggah file e-Statement PDF dari Bank Anda. AI akan mencocokkannya
            dengan data sistem secara otomatis.
          </p>
        </div>

        {/* INPUT SECTION */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                Akun Bank Mutasi
              </label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none focus:border-purple-400"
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

            {/* TOMBOL PEMILIH MODE AI */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl">
              <label className="block text-xs font-bold text-slate-500 mb-3 uppercase">
                Tugas Pencarian AI
              </label>
              <div className="flex flex-col gap-3">
                <label
                  className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border transition-all ${analysisMode === "all" ? "bg-purple-50 border-purple-300 shadow-sm" : "hover:bg-slate-50 border-slate-100"}`}
                >
                  <input
                    type="radio"
                    value="all"
                    checked={analysisMode === "all"}
                    onChange={(e) => setAnalysisMode(e.target.value)}
                    className="w-4 h-4 mt-0.5 text-purple-600 accent-purple-600"
                  />
                  <div className="flex flex-col">
                    <span
                      className={`text-sm font-bold ${analysisMode === "all" ? "text-purple-800" : "text-slate-700"}`}
                    >
                      Baca Semua Transaksi
                    </span>
                    <span className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Catat semua uang masuk dan keluar secara umum.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border transition-all ${analysisMode === "revenue" ? "bg-emerald-50 border-emerald-300 shadow-sm" : "hover:bg-slate-50 border-slate-100"}`}
                >
                  <input
                    type="radio"
                    value="revenue"
                    checked={analysisMode === "revenue"}
                    onChange={(e) => setAnalysisMode(e.target.value)}
                    className="w-4 h-4 mt-0.5 text-emerald-600 accent-emerald-600"
                  />
                  <div className="flex flex-col">
                    <span
                      className={`text-sm font-bold ${analysisMode === "revenue" ? "text-emerald-800" : "text-slate-700"}`}
                    >
                      Cocokkan Pendapatan (Rekonsiliasi)
                    </span>
                    <span className="text-xs text-emerald-600/80 mt-0.5 leading-relaxed">
                      Abaikan uang keluar. Tarik uang masuk lalu cocokkan dengan
                      Riwayat Penjualan (Toleransi selisih Rp 6.500).
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-col">
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
              Upload File e-Statement (PDF)
            </label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 cursor-pointer transition ${selectedFile ? "border-purple-500 bg-purple-50" : "border-slate-300 hover:border-purple-400 hover:bg-slate-50"}`}
            >
              <FileUp
                size={48}
                className={
                  selectedFile ? "text-purple-600 mb-4" : "text-slate-400 mb-4"
                }
              />
              {selectedFile ? (
                <div className="text-center">
                  <p className="font-bold text-purple-700">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-purple-500 mt-1">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="font-bold text-slate-600">
                    Klik untuk memilih file PDF
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Maksimal 5MB</p>
                </div>
              )}
            </div>

            <input
              type="file"
              accept=".pdf"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={handleAnalyzeFile}
              disabled={isAnalyzing || !selectedFile}
              className={`mt-4 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition transform active:scale-95 w-full ${analysisMode === "revenue" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200" : "bg-purple-600 hover:bg-purple-700 shadow-purple-200"} disabled:bg-slate-300`}
            >
              {isAnalyzing ? (
                <RefreshCw className="animate-spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}
              {analysisMode === "revenue"
                ? "Mulai Pencocokan AI"
                : "Mulai Analisis AI"}
            </button>
          </div>
        </div>

        {/* PREVIEW SECTION */}
        {parsedData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-500">
            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700 text-sm">
                Pratinjau Hasil Jurnal (Bisa Diedit)
              </span>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-bold">
                {parsedData.length} Transaksi Terdeteksi
              </span>
            </div>

            <div className="overflow-x-auto touch-scroll">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3">Akun Debit</th>
                    <th className="p-3">Akun Kredit</th>
                    <th className="p-3 text-right">Nominal Asli (Rp)</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedData.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-50 hover:bg-slate-50/50"
                    >
                      <td className="p-2">
                        <input
                          type="date"
                          value={row.transaction_date}
                          onChange={(e) =>
                            updateRow(idx, "transaction_date", e.target.value)
                          }
                          className="w-full px-2 py-1.5 border rounded outline-none"
                        />
                      </td>
                      <td className="p-2 min-w-[200px]">
                        <input
                          type="text"
                          value={row.description}
                          onChange={(e) =>
                            updateRow(idx, "description", e.target.value)
                          }
                          className="w-full px-2 py-1.5 border rounded outline-none font-medium text-slate-700"
                        />
                      </td>
                      <td className="p-2 min-w-[200px]">
                        <select
                          value={row.debit_account_code}
                          onChange={(e) =>
                            updateRow(idx, "debit_account_code", e.target.value)
                          }
                          className={`w-full px-2 py-1.5 border rounded outline-none font-medium ${row.debit_account_code.startsWith("1") ? "text-emerald-700 bg-emerald-50" : ""}`}
                        >
                          <option value="">-- Pilih --</option>
                          {coa.map((a) => (
                            <option key={a.account_code} value={a.account_code}>
                              {a.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 min-w-[200px]">
                        <select
                          value={row.credit_account_code}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "credit_account_code",
                              e.target.value,
                            )
                          }
                          className={`w-full px-2 py-1.5 border rounded outline-none font-medium ${row.credit_account_code.startsWith("1") ? "text-emerald-700 bg-emerald-50" : ""}`}
                        >
                          <option value="">-- Pilih --</option>
                          {coa.map((a) => (
                            <option key={a.account_code} value={a.account_code}>
                              {a.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 w-32">
                        <CurrencyInput
                          value={row.amount}
                          onValueChange={(vals) =>
                            updateRow(idx, "amount", vals.floatValue || 0)
                          }
                          className="w-full px-2 py-1.5 border rounded outline-none text-right font-bold text-slate-700"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => removeRow(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border-t border-slate-200 p-4 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Total Nominal Ditarik
                </span>
                <span className="text-2xl font-black text-slate-800">
                  Rp {totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition transform active:scale-95"
              >
                {isSubmitting ? (
                  <RefreshCw className="animate-spin" size={20} />
                ) : (
                  <Save size={20} />
                )}
                Simpan ke Laporan Keuangan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
