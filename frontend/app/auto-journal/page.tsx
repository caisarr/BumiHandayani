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
  CheckCircle2,
  ClipboardCheck,
  Search,
  Edit3,
  RotateCcw
} from "lucide-react";
import { api } from "@/lib/axios";
import { toast } from "sonner";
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
  is_duplicate?: boolean; 
  duplicate_message?: string; 
  is_edited?: boolean; 
}

const DRAFT_KEY = "autoJournalDraft";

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
  const [rawText, setRawText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const ITEMS_PER_PAGE = 50;

  useEffect(() => {
    fetchAccounts();
    loadDraftFromStorage();
  }, []);

  // FITUR BARU 1: Fungsi memuat draft saat pertama kali buka halaman
  const loadDraftFromStorage = () => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        const { savedData, savedBank, savedMode, savedText } = JSON.parse(draft);
        if (savedData && savedData.length > 0) {
          setParsedData(savedData);
          if (savedBank) setSelectedBank(savedBank);
          if (savedMode) setAnalysisMode(savedMode);
          if (savedText) setRawText(savedText);
          toast.success("Progress sebelumnya berhasil dipulihkan!");
        }
      }
    } catch (e) {
      console.error("Gagal memuat draft", e);
    } finally {
      setIsDraftLoaded(true);
    }
  };

  // FITUR BARU 2: Auto-Save ke LocalStorage setiap ada perubahan (jika draft sudah diload)
  useEffect(() => {
    if (isDraftLoaded) {
      if (parsedData.length > 0 || rawText.trim() !== "") {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            savedData: parsedData,
            savedBank: selectedBank,
            savedMode: analysisMode,
            savedText: rawText,
          })
        );
      } else {
        localStorage.removeItem(DRAFT_KEY); // Bersihkan storage jika kosong
      }
    }
  }, [parsedData, selectedBank, analysisMode, rawText, isDraftLoaded]);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      const all: Account[] = res.data;
      setCoa(all);
      const cash = all.filter((a) => a.account_code.startsWith("1"));
      setCashAccounts(cash);
      
      // Jangan timpa selectedBank jika sudah ada dari draft
      if (cash.length > 0 && !selectedBank) {
        setSelectedBank(cash[0].account_code);
      }
    } catch (error) {
      toast.error("Gagal memuat Daftar Akun");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.name.endsWith(".json")) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setRawText(ev.target?.result as string);
          toast.success(`File JSON "${file.name}" berhasil dibaca!`);
        };
        reader.readAsText(file);
        setSelectedFile(null);
        return;
      }
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
        return toast.error("Hanya menerima file PDF, CSV, atau JSON!");
      }
      setSelectedFile(file);
    }
  };

  const handleAnalyzeFile = async () => {
    if (!selectedBank) return toast.error("Pilih Akun Kas/Bank dulu!");
    if (!selectedFile && !rawText.trim())
      return toast.error("Silakan upload file PDF, CSV, atau paste teks JSON!");

    setIsAnalyzing(true);
    const toastId = toast.loading(
      "AI sedang membaca dan menganalisis PDF Anda...",
    );

    try {
      const formData = new FormData();
      formData.append("bank_account_code", selectedBank);
      formData.append("analysis_mode", analysisMode);
      if (selectedFile) formData.append("file", selectedFile);
      if (rawText.trim()) formData.append("mutation_text", rawText.trim());

      const res = await api.post("/auto-journal/analyze-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data && res.data.data) {
        setParsedData(res.data.data);
        setCurrentPage(1); 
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
    newData[index] = { ...newData[index], [field]: value, is_edited: true };
    setParsedData(newData);
  };

  const removeRow = (index: number) => {
    setParsedData(parsedData.filter((_, i) => i !== index));
  };

  // FITUR BARU 3: Tombol Mulai Baru (Membersihkan Draft)
  const handleClearDraft = () => {
    if (confirm("Anda yakin ingin membuang semua hasil dan memulai ulang dari awal?")) {
      setParsedData([]);
      setRawText("");
      setSelectedFile(null);
      localStorage.removeItem(DRAFT_KEY);
      toast.success("Sesi dibersihkan. Silakan upload PDF baru.");
    }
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
      
      // Bersihkan local storage karena sudah berhasil disimpan
      localStorage.removeItem(DRAFT_KEY);
      
      setParsedData([]);
      setSelectedFile(null);
      setRawText("");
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
  const emptyDebitCount = parsedData.filter((row) => !row.debit_account_code).length;
  const emptyCreditCount = parsedData.filter((row) => !row.credit_account_code).length;
  const incompleteCount = parsedData.filter((row) => !row.debit_account_code || !row.credit_account_code).length;
  const okCount = parsedData.length - incompleteCount - duplicateCount;

  const filteredData = searchQuery.trim()
    ? parsedData
        .map((row, originalIndex) => ({ row, originalIndex }))
        .filter(({ row }) => {
          const q = searchQuery.toLowerCase();
          const matchDesc = row.description.toLowerCase().includes(q);
          const matchAmount = String(row.amount).includes(q) || row.amount.toLocaleString("id-ID").includes(q);
          return matchDesc || matchAmount;
        })
    : parsedData.map((row, originalIndex) => ({ row, originalIndex }));

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Mencegah kedipan data saat pertama kali reload
  if (!isDraftLoaded) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 pb-32">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Sparkles className="text-purple-500" size={32} /> Auto-Jurnal AI
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Unggah file e-Statement PDF atau CSV dari Bank Anda. Sistem akan mengekstrak
            otomatis semua transaksinya.
          </p>
        </div>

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
                <b>e-Statement berformat PDF</b> atau <b>mutasi berformat CSV</b>. Pastikan file tidak
                dikunci password.
              </p>
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
                Upload File PDF / CSV / JSON
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-4 cursor-pointer transition min-h-[140px] ${selectedFile ? "border-purple-500 bg-purple-50" : "border-slate-300 hover:border-purple-400 hover:bg-slate-50"}`}
              >
                <FileUp
                  size={32}
                  className={
                    selectedFile ? "text-purple-600 mb-2" : "text-slate-400 mb-2"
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
                      Klik utk Upload PDF/CSV
                    </p>
                    <p className="text-xs text-slate-400 mt-1">Maksimal 5MB</p>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept=".pdf,.json,.csv"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-2 bg-white text-xs text-slate-400 font-bold uppercase">ATAU</span>
              </div>
            </div>

            <div>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder='Paste Teks atau format JSON mutasi di sini...'
                className="w-full h-32 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium outline-none focus:border-purple-400 resize-none transition"
              />
            </div>

            <button
              onClick={handleAnalyzeFile}
              disabled={isAnalyzing || (!selectedFile && !rawText.trim())}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white px-6 py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-200 transition transform active:scale-95 w-full"
            >
              {isAnalyzing ? (
                <RefreshCw className="animate-spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}
              Mulai Analisis File
            </button>
          </div>
        </div>

        {/* AUTO CHECKING SUMMARY */}
        {parsedData.length > 0 && (
          <div className="glass-panel rounded-3xl border border-slate-200 overflow-hidden animate-in fade-in duration-500 bg-white shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <ClipboardCheck size={20} className="text-purple-500" />
                <span className="font-bold text-slate-700">Hasil Auto-Checking</span>
              </div>
              <button 
                onClick={handleClearDraft}
                className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border border-red-100"
              >
                <RotateCcw size={14} /> Buang & Mulai Baru
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-slate-100">
              <div className="px-5 py-4">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Total Transaksi</p>
                <p className="text-2xl font-black text-slate-700">{parsedData.length}</p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Siap Disimpan</p>
                <p className={`text-2xl font-black ${okCount === parsedData.length ? 'text-emerald-600' : 'text-slate-700'}`}>{okCount}</p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Akun Belum Terisi</p>
                <p className={`text-2xl font-black ${incompleteCount > 0 ? 'text-red-500' : 'text-slate-300'}`}>{incompleteCount}</p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Kemungkinan Duplikat</p>
                <p className={`text-2xl font-black ${duplicateCount > 0 ? 'text-orange-500' : 'text-slate-300'}`}>{duplicateCount}</p>
              </div>
            </div>
            {incompleteCount > 0 && (
              <div className="mx-5 mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
                <AlertTriangle size={16} className="text-red-500 mt-0.5 shrink-0" />
                <div className="text-xs text-red-700">
                  <b>{incompleteCount} baris</b> memiliki akun {emptyDebitCount > 0 && `Debit`}{emptyDebitCount > 0 && emptyCreditCount > 0 && " dan "}{emptyCreditCount > 0 && `Kredit`} yang belum terisi. <b>Harap isi akun yang berwarna merah di bawah sebelum menyimpan!</b>
                </div>
              </div>
            )}
            {incompleteCount === 0 && duplicateCount === 0 && (
              <div className="mx-5 mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                <span className="text-xs text-emerald-700 font-semibold">Semua transaksi siap disimpan ke laporan keuangan!</span>
              </div>
            )}
          </div>
        )}

        {/* PREVIEW SECTION */}
        {parsedData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in duration-500">
            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex justify-between items-center flex-wrap gap-2">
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
              <div className="bg-slate-50/50 px-4 py-2 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari deskripsi, akun, tanggal..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:border-purple-400 bg-white"
                  />
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap">
                  {searchQuery ? <><b>{filteredData.length}</b> hasil dari </> : <>Menampilkan <b>{(currentPage-1)*ITEMS_PER_PAGE+1}–{Math.min(currentPage*ITEMS_PER_PAGE, filteredData.length)}</b> dari </> }<b>{parsedData.length}</b> transaksi
                </span>
                <div className="flex gap-1">
                  <button onClick={() => setCurrentPage(p => Math.max(1, p-1))} disabled={currentPage === 1} className="px-3 py-1 text-xs rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition font-bold">&larr; Prev</button>
                  <span className="px-3 py-1 text-xs font-bold text-slate-600">{currentPage}/{totalPages || 1}</span>
                  <button onClick={() => setCurrentPage(p => Math.min(totalPages, p+1))} disabled={currentPage === totalPages || totalPages === 0} className="px-3 py-1 text-xs rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition font-bold">Next &rarr;</button>
                </div>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="p-3 w-[120px] whitespace-nowrap">Tanggal</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3 w-[180px] whitespace-nowrap">Akun Debit</th>
                    <th className="p-3 w-[180px] whitespace-nowrap">Akun Kredit</th>
                    <th className="p-3 text-right w-[160px] whitespace-nowrap">Nominal (Rp)</th>
                    <th className="p-3 text-center w-[50px]">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map(({ row, originalIndex }, idx) => {
                    const isDebitEmpty = !row.debit_account_code;
                    const isCreditEmpty = !row.credit_account_code;

                    return (
                    <tr
                      key={originalIndex}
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
                            updateRow(originalIndex, "transaction_date", e.target.value)
                          }
                          className={`w-full px-2 py-1.5 border rounded outline-none ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"}`}
                        />
                        {row.is_edited && (
                          <div className="mt-1.5">
                            <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold border border-blue-200">
                              <Edit3 size={10} /> Diedit
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="p-2 pt-3">
                        <textarea
                          rows={2}
                          value={row.description}
                          onChange={(e) =>
                            updateRow(originalIndex, "description", e.target.value)
                          }
                          className={`w-full px-3 py-2 border rounded outline-none resize-y min-h-[44px] text-xs leading-relaxed whitespace-normal break-words ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"}`}
                          placeholder="Ketik keterangan jurnal..."
                        />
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

                      <td className="p-2 pt-3">
                        <select
                          value={row.debit_account_code}
                          onChange={(e) =>
                            updateRow(originalIndex, "debit_account_code", e.target.value)
                          }
                          className={`w-full px-2 py-2 border rounded outline-none font-medium transition-colors ${
                            isDebitEmpty 
                              ? "border-red-400 bg-red-50 focus:border-red-500 text-red-600 ring-1 ring-red-400/30" 
                              : row.is_duplicate 
                                ? "border-orange-200 focus:border-orange-400 bg-white" 
                                : "border-slate-200 focus:border-purple-400"
                          } ${row.debit_account_code.startsWith("1") ? "text-emerald-700 bg-emerald-50/50" : ""}`}
                        >
                          <option value="">-- PILIH AKUN --</option>
                          {coa.map((a) => (
                            <option key={a.account_code} value={a.account_code}>
                              {a.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 pt-3">
                        <select
                          value={row.credit_account_code}
                          onChange={(e) =>
                            updateRow(
                              originalIndex,
                              "credit_account_code",
                              e.target.value,
                            )
                          }
                          className={`w-full px-2 py-2 border rounded outline-none font-medium transition-colors ${
                            isCreditEmpty 
                              ? "border-red-400 bg-red-50 focus:border-red-500 text-red-600 ring-1 ring-red-400/30" 
                              : row.is_duplicate 
                                ? "border-orange-200 focus:border-orange-400 bg-white" 
                                : "border-slate-200 focus:border-purple-400"
                          } ${row.credit_account_code.startsWith("1") ? "text-emerald-700 bg-emerald-50/50" : ""}`}
                        >
                          <option value="">-- PILIH AKUN --</option>
                          {coa.map((a) => (
                            <option key={a.account_code} value={a.account_code}>
                              {a.account_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 pt-3 w-[160px]">
                        <CurrencyInput
                          value={row.amount}
                          onValueChange={(vals: any) =>
                            updateRow(originalIndex, "amount", vals.floatValue || 0)
                          }
                          className={`w-full px-2 py-2 border rounded outline-none text-right font-bold text-slate-700 ${row.is_duplicate ? "border-orange-200 focus:border-orange-400 bg-white" : "border-slate-200 focus:border-purple-400"}`}
                        />
                      </td>
                      <td className="p-2 text-center pt-4">
                        <button
                          onClick={() => removeRow(originalIndex)}
                          className={`p-2 rounded-lg transition ${row.is_duplicate ? "text-orange-500 hover:bg-orange-100" : "text-slate-400 hover:text-red-500 hover:bg-red-50"}`}
                          title="Hapus Baris"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-white border-t border-slate-200 p-4 flex flex-col md:flex-row justify-between items-center gap-4">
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
                disabled={isSubmitting || incompleteCount > 0}
                className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition transform active:scale-95"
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