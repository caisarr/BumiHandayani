"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Save,
  Trash2,
  FileUp,
  RefreshCw,
  FileText,
  AlertTriangle,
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
  is_duplicate?: boolean; // <-- Tambahan penanda duplikat
  duplicate_message?: string; // <-- Pesan peringatan
}

export default function AutoJournalPage() {
  const [coa, setCoa] = useState<Account[]>([]);
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);
  const [selectedBank, setSelectedBank] = useState("");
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
      "AI sedang membaca dan menganalisis PDF Anda...",
    );

    try {
      const formData = new FormData();
      formData.append("bank_account_code", selectedBank);
      formData.append("analysis_mode", analysisMode);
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
  const duplicateCount = parsedData.filter((row) => row.is_duplicate).length;

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 pb-32">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Sparkles className="text-purple-500" size={32} /> Auto-Jurnal AI
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Unggah file e-Statement PDF dari Bank Anda. AI akan mengekstrak
            otomatis semua transaksinya.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-3xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-8">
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

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase text-purple-600">
                Mode Analisis AI
              </label>
              <select
                value={analysisMode}
                onChange={(e) => setAnalysisMode(e.target.value)}
                className="w-full px-4 py-3 bg-purple-50 border border-purple-200 rounded-lg text-purple-900 font-bold outline-none focus:border-purple-500 transition-colors shadow-sm cursor-pointer"
              >
                <option value="all">Semua Transaksi (Masuk & Keluar)</option>
                <option value="revenue">Hanya Uang Masuk (Penerimaan)</option>
                <option value="expense">Hanya Uang Keluar (Pengeluaran)</option>
              </select>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h4 className="font-bold text-slate-700 text-sm mb-2 flex items-center gap-2">
                <FileText size={16} className="text-slate-400" /> Dukungan File:
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Fitur ini dirancang khusus untuk membaca{" "}
                <b>e-Statement berformat PDF</b>. Pastikan file PDF tidak
                dikunci password.
              </p>
            </div>
          </div>

          <div className="flex flex-col">
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
              Upload File PDF
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 cursor-pointer transition ${selectedFile ? "border-purple-500 bg-purple-50/50" : "border-slate-300 hover:border-purple-400 hover:bg-slate-50/50"}`}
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
              className="mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-200 transition transform active:scale-95 w-full"
            >
              {isAnalyzing ? (
                <RefreshCw className="animate-spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}
              Mulai Analisis PDF
            </button>
          </div>
        </div>

        {/* PREVIEW SECTION */}
        {parsedData.length > 0 && (
          <div className="glass-panel rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-500">
            <div className="bg-slate-50/50 px-4 py-4 border-b border-slate-200/60 flex justify-between items-center flex-wrap gap-2">
              <span className="font-bold text-slate-700 text-sm">
                Pratinjau Hasil Jurnal (Bisa Diedit)
              </span>
              <div className="flex gap-2">
                {duplicateCount > 0 && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1.5 rounded-md font-bold flex items-center gap-1.5 border border-orange-200">
                    <AlertTriangle size={14} /> {duplicateCount} Kemungkinan
                    Duplikat
                  </span>
                )}
                <span className="text-xs bg-purple-100 text-purple-700 px-3 py-1.5 rounded-md font-bold">
                  {parsedData.length} Transaksi Terdeteksi
                </span>
              </div>
            </div>

            <div className="overflow-x-auto touch-scroll custom-scrollbar">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="p-3 w-[120px]">Tanggal</th>
                    <th className="p-3 min-w-[350px]">Keterangan</th>
                    <th className="p-3 w-[200px]">Akun Debit</th>
                    <th className="p-3 w-[200px]">Akun Kredit</th>
                    <th className="p-3 text-right w-[150px]">Nominal (Rp)</th>
                    <th className="p-3 text-center w-[60px]">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedData.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`border-b align-top transition-colors ${
                        row.is_duplicate
                          ? "bg-orange-50/60 border-orange-100 hover:bg-orange-50"
                          : "border-slate-50 hover:bg-slate-50/50"
                      }`}
                    >
                      <td className="p-2 pt-3">
                        <input
                          type="date"
                          value={row.transaction_date}
                          onChange={(e) =>
                            updateRow(idx, "transaction_date", e.target.value)
                          }
                          className={`w-full px-2 py-1.5 border rounded outline-none ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"}`}
                        />
                      </td>

                      <td className="p-2 pt-3 min-w-[350px]">
                        <textarea
                          rows={2}
                          value={row.description}
                          onChange={(e) =>
                            updateRow(idx, "description", e.target.value)
                          }
                          className={`w-full px-3 py-2 border rounded outline-none resize-y min-h-[44px] text-sm leading-relaxed whitespace-normal ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"}`}
                          placeholder="Ketik keterangan jurnal..."
                        />
                        {/* WARNING MESSAGE UNTUK DUPLIKAT */}
                        {row.is_duplicate && (
                          <div className="text-[11px] font-bold text-orange-600 mt-1.5 flex items-start gap-1">
                            <AlertTriangle
                              size={12}
                              className="mt-0.5 shrink-0"
                            />
                            <span className="leading-tight">
                              {row.duplicate_message} (Hapus jika benar
                              duplikat)
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="p-2 pt-3 min-w-[200px]">
                        <select
                          value={row.debit_account_code}
                          onChange={(e) =>
                            updateRow(idx, "debit_account_code", e.target.value)
                          }
                          className={`w-full px-2 py-2 border rounded outline-none font-medium ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"} ${row.debit_account_code.startsWith("1") ? "text-emerald-700 bg-emerald-50/50" : ""}`}
                        >
                          <option value="">-- Pilih --</option>
                          {coa.map((a) => (
                            <option key={a.account_code} value={a.account_code}>
                              {a.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 pt-3 min-w-[200px]">
                        <select
                          value={row.credit_account_code}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "credit_account_code",
                              e.target.value,
                            )
                          }
                          className={`w-full px-2 py-2 border rounded outline-none font-medium ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"} ${row.credit_account_code.startsWith("1") ? "text-emerald-700 bg-emerald-50/50" : ""}`}
                        >
                          <option value="">-- Pilih --</option>
                          {coa.map((a) => (
                            <option key={a.account_code} value={a.account_code}>
                              {a.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 pt-3 w-32">
                        <CurrencyInput
                          value={row.amount}
                          onValueChange={(vals: any) =>
                            updateRow(idx, "amount", vals.floatValue || 0)
                          }
                          className={`w-full px-2 py-2 border rounded outline-none text-right font-bold text-slate-700 ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"}`}
                        />
                      </td>
                      <td className="p-2 text-center pt-4">
                        <button
                          onClick={() => removeRow(idx)}
                          className={`p-2 rounded-lg transition ${row.is_duplicate ? "text-orange-500 hover:bg-orange-100" : "text-slate-400 hover:text-red-500 hover:bg-red-50"}`}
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

            <div className="bg-transparent border-t border-slate-200/60 p-5 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Total Nominal Terdeteksi
                </span>
                <span className="text-2xl font-black text-slate-800">
                  Rp {totalAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition transform active:scale-95"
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
