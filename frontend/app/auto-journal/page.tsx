"use client";

import React, { useState, useEffect, useRef } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  UploadCloud,
  FileText,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Save,
  X,
  Banknote,
} from "lucide-react";
import toast from "react-hot-toast";

interface Account {
  account_code: string;
  account_name: string;
}

interface JournalResult {
  id: string; // ID unik sementara untuk UI
  transaction_date: string;
  description: string;
  debit_account_code: string;
  credit_account_code: string;
  amount: number;
}

export default function AutoJournalPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);

  // Form State
  const [file, setFile] = useState<File | null>(null);
  const [bankAccount, setBankAccount] = useState("");
  const [mode, setMode] = useState("revenue");

  // Process State
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [results, setResults] = useState<JournalResult[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mencegah user menutup tab saat AI sedang bekerja
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isProcessing || isSaving) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isProcessing, isSaving]);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      setAccounts(res.data);
      const cash = res.data.filter((a: Account) =>
        a.account_code.startsWith("1"),
      );
      setCashAccounts(cash);
      if (cash.length > 0) setBankAccount(cash[0].account_code);
    } catch (error) {
      toast.error("Gagal memuat daftar akun");
    }
  };

  // --- FILE HANDLING ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
      } else {
        toast.error("Mohon unggah file dengan format PDF.");
      }
    }
  };

  // --- PROSES AI ---
  const handleProcess = async () => {
    if (!file)
      return toast.error("Pilih file PDF e-Statement terlebih dahulu!");
    if (!bankAccount) return toast.error("Pilih Akun Bank sumber mutasi!");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bank_account_code", bankAccount);
    formData.append("analysis_mode", mode);

    setIsProcessing(true);
    setResults([]);

    try {
      const res = await api.post("/auto-journal/analyze-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 300000, // Beri waktu 5 menit untuk AI membaca
      });

      if (res.data && res.data.data) {
        // Tambahkan ID unik untuk kebutuhan rendering React
        const dataWithIds = res.data.data.map((item: any) => ({
          ...item,
          id: Math.random().toString(36).substr(2, 9),
        }));
        setResults(dataWithIds);
        toast.success(`Berhasil mengekstrak ${dataWithIds.length} transaksi!`);
      }
    } catch (error: any) {
      const errMsg =
        error.response?.data?.detail || "Terjadi kesalahan saat memproses PDF.";
      toast.error(errMsg, { duration: 5000 });
    } finally {
      setIsProcessing(false);
    }
  };

  // --- EDIT HASIL INLINE ---
  const handleUpdateRow = (
    id: string,
    field: keyof JournalResult,
    value: any,
  ) => {
    setResults(
      results.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  };

  const handleRemoveRow = (id: string) => {
    setResults(results.filter((r) => r.id !== id));
  };

  // --- SIMPAN KE DATABASE ---
  const handleSaveAll = async () => {
    if (results.length === 0) return;

    // Validasi singkat
    const invalid = results.find(
      (r) =>
        !r.debit_account_code ||
        !r.credit_account_code ||
        !r.amount ||
        !r.transaction_date,
    );
    if (invalid)
      return toast.error(
        "Ada baris yang datanya belum lengkap. Mohon periksa kembali.",
      );

    setIsSaving(true);
    let successCount = 0;
    const toastId = toast.loading(
      `Menyimpan 0 / ${results.length} transaksi...`,
    );

    try {
      for (const item of results) {
        const payload = {
          transaction_date: item.transaction_date,
          description: item.description,
          lines: [
            {
              account_code: item.debit_account_code,
              debit: Number(item.amount),
              credit: 0,
            },
            {
              account_code: item.credit_account_code,
              debit: 0,
              credit: Number(item.amount),
            },
          ],
        };
        await api.post("/manual-journals", payload);
        successCount++;
        toast.loading(
          `Menyimpan ${successCount} / ${results.length} transaksi...`,
          { id: toastId },
        );
      }

      toast.success(
        `${successCount} transaksi berhasil disimpan ke Buku Besar!`,
        { id: toastId },
      );
      setResults([]); // Kosongkan layar setelah sukses
      setFile(null);
    } catch (error) {
      toast.error(
        `Gagal menyimpan. Berhasil menyimpan ${successCount} transaksi.`,
        { id: toastId },
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);
  const totalAmount = results.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900 pb-32">
      {/* 🔒 OVERLAY PROCESSING (ANTI-CANCEL) 🔒 */}
      {(isProcessing || isSaving) && (
        <div className="fixed inset-0 z-[999] bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
              <div className="h-full bg-blue-600 animate-pulse w-full"></div>
            </div>

            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-blue-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                {isProcessing ? (
                  <Sparkles
                    size={40}
                    className="text-blue-600 animate-bounce"
                  />
                ) : (
                  <Save size={40} className="text-emerald-600 animate-pulse" />
                )}
              </div>

              <h2 className="text-2xl font-black text-slate-800 mb-2">
                {isProcessing ? "AI Sedang Membaca" : "Menyimpan Data"}
              </h2>

              <p className="text-slate-500 text-sm font-medium leading-relaxed mb-6">
                {isProcessing
                  ? "Robot akuntan sedang membedah PDF Bank Anda baris demi baris. Ini memakan waktu 1-2 menit."
                  : "Sedang mencatat transaksi ke dalam buku besar. Jangan tutup halaman."}
              </p>

              <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-xl flex items-start gap-3 text-left">
                <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Mohon JANGAN refresh atau menutup halaman ini!
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="bg-white p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 transition text-slate-500 shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 flex items-center gap-2">
              <Sparkles className="text-blue-600" /> Auto-Jurnal AI
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Ubah Mutasi Bank PDF menjadi Jurnal Keuangan secara otomatis.
            </p>
          </div>
        </div>

        {results.length === 0 ? (
          /* ==================================================
             MODE 1: TAMPILAN UPLOAD & KONFIGURASI
             ================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-500">
            {/* KOLOM KIRI: KONFIGURASI */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Banknote size={18} /> 1. Pilih Rekening Bank
                </h3>
                <select
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-slate-800 font-semibold outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
                >
                  {cashAccounts.map((acc) => (
                    <option key={acc.account_code} value={acc.account_code}>
                      {acc.account_code} - {acc.account_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Sparkles size={18} /> 2. Mode Kepintaran AI
                </h3>
                <div className="space-y-3">
                  <label
                    className={`flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${mode === "revenue" ? "border-blue-500 bg-blue-50/50" : "border-slate-100 hover:border-slate-300"}`}
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <input
                        type="radio"
                        name="mode"
                        value="revenue"
                        checked={mode === "revenue"}
                        onChange={() => setMode("revenue")}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold text-slate-800 text-sm">
                        Mode Omzet (Otomatis)
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 pl-7">
                      Fokus mencari uang masuk. Jika nominal cocok, AI akan
                      otomatis mengaitkannya ke Nomor Invoice pelanggan!
                    </span>
                  </label>

                  <label
                    className={`flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${mode === "all" ? "border-blue-500 bg-blue-50/50" : "border-slate-100 hover:border-slate-300"}`}
                  >
                    <div className="flex items-center gap-3 mb-1">
                      <input
                        type="radio"
                        name="mode"
                        value="all"
                        checked={mode === "all"}
                        onChange={() => setMode("all")}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold text-slate-800 text-sm">
                        Semua Transaksi (Manual)
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 pl-7">
                      Membaca uang masuk & keluar, lalu menebak kategori
                      akunnya.
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* KOLOM KANAN: DROPZONE UPLOAD */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col justify-center">
              <h3 className="font-bold text-slate-800 mb-4 text-center">
                3. Unggah File Mutasi (PDF)
              </h3>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[300px]
                  ${isDragging ? "border-blue-500 bg-blue-50" : file ? "border-emerald-500 bg-emerald-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"}
                `}
              >
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                />

                {file ? (
                  <div className="animate-in zoom-in duration-300 flex flex-col items-center">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                      <FileText size={40} />
                    </div>
                    <h4 className="text-lg font-bold text-emerald-700 mb-1">
                      File Siap Diproses!
                    </h4>
                    <p className="text-sm font-medium text-emerald-600/70 mb-4 px-4 py-1 bg-emerald-100 rounded-full">
                      {file.name}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1"
                    >
                      <X size={14} /> Ganti File
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center opacity-70">
                    <UploadCloud size={60} className="text-blue-500 mb-4" />
                    <h4 className="text-lg font-bold text-slate-700 mb-2">
                      Tarik & Lepas PDF di Sini
                    </h4>
                    <p className="text-sm text-slate-500">
                      Atau klik untuk memilih file dari komputer
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleProcess}
                  disabled={!file || isProcessing}
                  className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 active:scale-95"
                >
                  <Sparkles size={20} /> Analisa Sekarang
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ==================================================
             MODE 2: TAMPILAN HASIL (REVIEW & EDIT)
             ================================================== */
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[80vh] overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
            {/* HEADER HASIL */}
            <div className="px-6 py-4 bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-400" /> {results.length}{" "}
                  Data Berhasil Diekstrak
                </h2>
                <p className="text-slate-400 text-xs mt-1">
                  Periksa kembali akun dan nominalnya. Anda bisa mengeditnya
                  langsung di tabel.
                </p>
              </div>
              <button
                onClick={() => setResults([])}
                className="text-slate-400 hover:text-white text-sm font-medium px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition"
              >
                Batal / Mulai Ulang
              </button>
            </div>

            {/* TABEL RESPONSIF (EDITABLE) */}
            <div className="flex-1 overflow-auto custom-scrollbar bg-slate-50">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-slate-500 font-bold uppercase text-[10px] tracking-wider sticky top-0 z-10 shadow-sm">
                  <tr>
                    <th className="p-4 w-32">Tanggal</th>
                    <th className="p-4">Keterangan / Pelanggan</th>
                    <th className="p-4 w-48">Akun Debit</th>
                    <th className="p-4 w-48">Akun Kredit</th>
                    <th className="p-4 w-40 text-right">Nominal (Rp)</th>
                    <th className="p-4 w-16 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {results.map((row) => (
                    <tr
                      key={row.id}
                      className="bg-white hover:bg-blue-50/30 transition-colors group"
                    >
                      <td className="p-2">
                        <input
                          type="date"
                          value={row.transaction_date}
                          onChange={(e) =>
                            handleUpdateRow(
                              row.id,
                              "transaction_date",
                              e.target.value,
                            )
                          }
                          className="w-full bg-transparent p-2 rounded-md font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.description}
                          onChange={(e) =>
                            handleUpdateRow(
                              row.id,
                              "description",
                              e.target.value,
                            )
                          }
                          className={`w-full bg-transparent p-2 rounded-md font-bold outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition
                            ${row.description.includes("(Auto-Matched)") ? "text-emerald-600" : "text-slate-800"}`}
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={row.debit_account_code}
                          onChange={(e) =>
                            handleUpdateRow(
                              row.id,
                              "debit_account_code",
                              e.target.value,
                            )
                          }
                          className="w-full bg-transparent p-2 rounded-md text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
                        >
                          <option value="">-- Pilih --</option>
                          {accounts.map((acc) => (
                            <option
                              key={acc.account_code}
                              value={acc.account_code}
                            >
                              {acc.account_code} - {acc.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <select
                          value={row.credit_account_code}
                          onChange={(e) =>
                            handleUpdateRow(
                              row.id,
                              "credit_account_code",
                              e.target.value,
                            )
                          }
                          className="w-full bg-transparent p-2 rounded-md text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
                        >
                          <option value="">-- Pilih --</option>
                          {accounts.map((acc) => (
                            <option
                              key={acc.account_code}
                              value={acc.account_code}
                            >
                              {acc.account_code} - {acc.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={row.amount}
                          onChange={(e) =>
                            handleUpdateRow(
                              row.id,
                              "amount",
                              parseFloat(e.target.value) || 0,
                            )
                          }
                          className="w-full bg-transparent p-2 rounded-md font-mono font-bold text-slate-800 text-right outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => handleRemoveRow(row.id)}
                          className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* FOOTER ACTION */}
            <div className="p-4 md:p-6 bg-white border-t border-slate-200 shrink-0 flex flex-col md:flex-row justify-between items-center gap-4 z-20 shadow-[0_-10px_20px_rgba(0,0,0,0.03)]">
              <div className="flex gap-8">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Total Item
                  </p>
                  <p className="text-xl font-black text-slate-800">
                    {results.length} Baris
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Total Nominal
                  </p>
                  <p className="text-xl font-black text-blue-600">
                    {formatRupiah(totalAmount)}
                  </p>
                </div>
              </div>

              <button
                onClick={handleSaveAll}
                disabled={isSaving || results.length === 0}
                className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white px-10 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 active:scale-95"
              >
                <Save size={20} /> Simpan ke Buku Besar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
