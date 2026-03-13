"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  Plus,
  Trash2,
  Save,
  FileText,
  Search,
  Edit3,
  X,
  AlertCircle,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

interface Account {
  account_code: string;
  account_name: string;
}
interface JournalLine {
  id: number;
  account_code: string;
  debit: number | string;
  credit: number | string;
}
interface JournalEntry {
  id: number;
  transaction_date: string;
  description: string;
  entry_type: string;
  journal_lines: any[];
}

export default function GeneralJournalPage() {
  const [activeTab, setActiveTab] = useState<"history" | "input">("history");
  const [accounts, setAccounts] = useState<Account[]>([]);

  // State untuk Input / Create
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState<JournalLine[]>([
    { id: 1, account_code: "", debit: 0, credit: 0 },
    { id: 2, account_code: "", debit: 0, credit: 0 },
  ]);

  // State untuk History
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 20;

  // State untuk Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLines, setEditLines] = useState<JournalLine[]>([]);

  useEffect(() => {
    fetchAccounts();
  }, []);
  useEffect(() => {
    if (activeTab === "history") fetchJournals();
  }, [activeTab, startDate, endDate]);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      setAccounts(res.data);
    } catch (error) {
      toast.error("Gagal memuat daftar akun");
    }
  };

  const fetchJournals = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(
        `/journal?start_date=${startDate}&end_date=${endDate}`,
      );
      const manualOnly = res.data.filter((j: any) => j.entry_type === "MANUAL");
      setJournals(manualOnly);
    } catch (error) {
      toast.error("Gagal memuat riwayat jurnal");
    } finally {
      setIsLoading(false);
    }
  };

  // Quick date range shortcuts
  const setQuickRange = (type: "this_month" | "last_month" | "3_months") => {
    const now = new Date();
    if (type === "this_month") {
      setStartDate(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0]);
      setEndDate(now.toISOString().split("T")[0]);
    } else if (type === "last_month") {
      setStartDate(new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split("T")[0]);
      setEndDate(new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split("T")[0]);
    } else {
      setStartDate(new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString().split("T")[0]);
      setEndDate(now.toISOString().split("T")[0]);
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // --- FUNGSI CREATE / INPUT ---
  const handleAddLine = (isEdit = false) => {
    const newLine = { id: Date.now(), account_code: "", debit: 0, credit: 0 };
    if (isEdit) setEditLines([...editLines, newLine]);
    else setLines([...lines, newLine]);
  };

  const handleRemoveLine = (id: number, isEdit = false) => {
    if (isEdit) {
      if (editLines.length > 2)
        setEditLines(editLines.filter((l) => l.id !== id));
    } else {
      if (lines.length > 2) setLines(lines.filter((l) => l.id !== id));
    }
  };

  const handleUpdateLine = (
    id: number,
    field: "account_code" | "debit" | "credit",
    value: any,
    isEdit = false,
  ) => {
    const updateFn = isEdit ? setEditLines : setLines;
    const currentLines = isEdit ? editLines : lines;

    updateFn(
      currentLines.map((l) => {
        if (l.id === id) {
          const updated = { ...l, [field]: value };
          if (field === "debit" && Number(value) > 0) updated.credit = 0;
          if (field === "credit" && Number(value) > 0) updated.debit = 0;
          return updated;
        }
        return l;
      }),
    );
  };

  const calculateTotals = (currentLines: JournalLine[]) => {
    const totalDebit = currentLines.reduce(
      (sum, l) => sum + (Number(l.debit) || 0),
      0,
    );
    const totalCredit = currentLines.reduce(
      (sum, l) => sum + (Number(l.credit) || 0),
      0,
    );
    return {
      totalDebit,
      totalCredit,
      isBalanced: totalDebit === totalCredit && totalDebit > 0,
    };
  };

  const handleSave = async () => {
    if (!description.trim())
      return toast.error("Keterangan jurnal wajib diisi!");
    const { isBalanced } = calculateTotals(lines);
    if (!isBalanced)
      return toast.error("Total Debit dan Kredit harus seimbang (Balance)!");

    const payload = {
      transaction_date: date,
      description,
      lines: lines
        .map((l) => ({
          account_code: l.account_code,
          debit: Number(l.debit),
          credit: Number(l.credit),
        }))
        .filter((l) => l.account_code && (l.debit > 0 || l.credit > 0)),
    };

    const tid = toast.loading("Menyimpan jurnal...");
    try {
      await api.post("/manual-journals", payload);
      toast.success("Jurnal berhasil disimpan!", { id: tid });
      setDescription("");
      setLines([
        { id: 1, account_code: "", debit: 0, credit: 0 },
        { id: 2, account_code: "", debit: 0, credit: 0 },
      ]);
      setActiveTab("history");
    } catch (error) {
      toast.error("Gagal menyimpan jurnal.", { id: tid });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus jurnal ini secara permanen?")) return;
    const tid = toast.loading("Menghapus...");
    try {
      await api.delete(`/journal-entries/${id}`);
      toast.success("Jurnal dihapus", { id: tid });
      fetchJournals();
    } catch (error) {
      toast.error("Gagal menghapus", { id: tid });
    }
  };

  // --- FUNGSI EDIT ---
  const openEditModal = (journal: JournalEntry) => {
    setEditId(journal.id);
    setEditDate(journal.transaction_date);
    setEditDescription(journal.description);
    const mappedLines = journal.journal_lines.map((l: any, idx: number) => ({
      id: Date.now() + idx,
      account_code: l.account_code,
      debit: l.debit_amount,
      credit: l.credit_amount,
    }));
    while (mappedLines.length < 2) {
      mappedLines.push({ id: Date.now() + Math.random(), account_code: "", debit: 0, credit: 0 });
    }
    setEditLines(mappedLines);
    setIsEditModalOpen(true);
  };

  const handleUpdateSave = async () => {
    if (!editDescription.trim())
      return toast.error("Keterangan jurnal wajib diisi!");
    const { isBalanced } = calculateTotals(editLines);
    if (!isBalanced)
      return toast.error("Total Debit dan Kredit harus seimbang (Balance)!");

    const payload = {
      transaction_date: editDate,
      description: editDescription,
      lines: editLines
        .map((l) => ({
          account_code: l.account_code,
          debit: Number(l.debit),
          credit: Number(l.credit),
        }))
        .filter((l) => l.account_code && (l.debit > 0 || l.credit > 0)),
    };

    const tid = toast.loading("Memperbarui jurnal...");
    try {
      await api.put(`/manual-journals/${editId}`, payload);
      toast.success("Jurnal berhasil diperbarui!", { id: tid });
      setIsEditModalOpen(false);
      fetchJournals();
    } catch (error) {
      toast.error("Gagal memperbarui jurnal.", { id: tid });
    }
  };

  const renderLinesEditor = (currentLines: JournalLine[], isEdit: boolean) => {
    const { totalDebit, totalCredit, isBalanced } = calculateTotals(currentLines);
    const selisih = Math.abs(totalDebit - totalCredit);

    return (
      <div className="space-y-4">
        <div className="hidden md:flex gap-3 px-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <div className="flex-1">Pilih Akun Perkiraan (COA)</div>
          <div className="w-40 text-right">Debit (Rp)</div>
          <div className="w-40 text-right">Kredit (Rp)</div>
          <div className="w-10"></div>
        </div>

        {currentLines.map((line) => (
          <div
            key={line.id}
            className="flex flex-col md:flex-row gap-3 items-center bg-slate-50 p-3 md:p-2 rounded-xl border border-slate-200"
          >
            <div className="w-full md:flex-1">
              <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">Pilih Akun</label>
              <select
                value={line.account_code}
                onChange={(e) => handleUpdateLine(line.id, "account_code", e.target.value, isEdit)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-semibold text-slate-700"
              >
                <option value="" disabled>-- Pilih Akun --</option>
                {accounts.map((a) => (
                  <option key={a.account_code} value={a.account_code}>
                    {a.account_code} - {a.account_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-40">
              <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">Debit (Rp)</label>
              <input
                type="number"
                value={line.debit || ""}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleUpdateLine(line.id, "debit", e.target.value, isEdit)}
                placeholder="0"
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 md:text-right font-mono font-bold"
              />
            </div>

            <div className="w-full md:w-40">
              <label className="md:hidden text-xs font-bold text-slate-500 mb-1 block">Kredit (Rp)</label>
              <input
                type="number"
                value={line.credit || ""}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleUpdateLine(line.id, "credit", e.target.value, isEdit)}
                placeholder="0"
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 md:text-right font-mono font-bold text-rose-600"
              />
            </div>

            <button
              onClick={() => handleRemoveLine(line.id, isEdit)}
              className="w-full md:w-10 p-2.5 text-slate-400 hover:text-red-500 bg-white md:bg-transparent border border-slate-200 md:border-none rounded-lg flex justify-center items-center"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}

        <button
          onClick={() => handleAddLine(isEdit)}
          className="text-blue-600 hover:text-blue-800 font-bold text-sm flex items-center gap-1 mt-2 px-2 py-1"
        >
          <Plus size={16} /> Tambah Baris Jurnal
        </button>

        <div className="mt-6 border-t border-slate-200 pt-4 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          {!isBalanced && (totalDebit > 0 || totalCredit > 0) ? (
            <div className="bg-rose-50 text-rose-600 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 border border-rose-100 w-full md:w-auto">
              <AlertCircle size={16} /> Selisih: Rp {selisih.toLocaleString("id-ID")}
            </div>
          ) : (
            <div></div>
          )}
          <div className="flex gap-6 w-full md:w-auto bg-slate-800 text-white p-4 rounded-xl shadow-inner">
            <div className="flex-1 md:flex-none">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Total Debit</p>
              <p className="text-lg font-mono font-bold">Rp {totalDebit.toLocaleString("id-ID")}</p>
            </div>
            <div className="flex-1 md:flex-none">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Total Kredit</p>
              <p className="text-lg font-mono font-bold">Rp {totalCredit.toLocaleString("id-ID")}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Filter pencarian
  const filteredJournals = searchQuery.trim()
    ? journals.filter((j) => {
        const searchLower = searchQuery.toLowerCase();
        // Menghapus titik jika user mencari dengan format ribuan (misal: 100.000 menjadi 100000)
        const searchNominal = searchQuery.replace(/\./g, "");

        return (
          j.description.toLowerCase().includes(searchLower) ||
          j.transaction_date.includes(searchLower) ||
          j.journal_lines.some(
            (l: any) =>
              l.account_code?.toLowerCase().includes(searchLower) ||
              String(l.debit_amount).includes(searchNominal) ||
              String(l.credit_amount).includes(searchNominal)
          )
        );
      })
    : journals;

  const totalPages = Math.max(1, Math.ceil(filteredJournals.length / PAGE_SIZE));
  const pagedJournals = filteredJournals.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 pb-32">
      {/* MODAL EDIT JURNAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200/50 flex justify-between items-center bg-slate-50/50 rounded-t-3xl">
              <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Edit3 size={20} className="text-blue-600" /> Edit Jurnal Manual
              </h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:bg-slate-200 p-1.5 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Tanggal Jurnal</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 font-bold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Keterangan / Deskripsi</label>
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5">
                {renderLinesEditor(editLines, true)}
              </div>
            </div>

            <div className="p-5 border-t border-slate-200/50 bg-slate-50/50 flex justify-end gap-3 rounded-b-3xl">
              <button onClick={() => setIsEditModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-200">
                Batal
              </button>
              <button onClick={handleUpdateSave} className="px-8 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md flex items-center gap-2">
                <Save size={18} /> Perbarui Data
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <FileText className="text-blue-600" /> Jurnal Manual
            </h1>
            <p className="text-slate-500 text-sm mt-1">Catat dan kelola transaksi penyesuaian di luar operasional kasir.</p>
          </div>
          <div className="flex bg-slate-200/50 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab("history")}
              className={`flex-1 flex px-6 py-2.5 rounded-md font-bold text-sm transition-all ${activeTab === "history" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Daftar Jurnal
            </button>
            <button
              onClick={() => setActiveTab("input")}
              className={`flex-1 flex items-center gap-1 px-6 py-2.5 rounded-md font-bold text-sm transition-all ${activeTab === "input" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Plus size={16} /> Buat Baru
            </button>
          </div>
        </div>

        {/* TAB HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-4 animate-in fade-in">
            {/* Filter Panel */}
            <div className="glass-panel p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              {/* Quick shortcuts */}
              <div className="flex gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-400 uppercase self-center">Cepat:</span>
                {[
                  { label: "Bulan Ini", type: "this_month" as const },
                  { label: "Bulan Lalu", type: "last_month" as const },
                  { label: "3 Bulan", type: "3_months" as const },
                ].map((s) => (
                  <button key={s.type} onClick={() => setQuickRange(s.type)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100 transition border border-blue-100">
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Dari</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none" />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Sampai</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold outline-none" />
                </div>
                <button onClick={fetchJournals}
                  className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-lg font-bold flex justify-center items-center gap-2">
                  <Search size={16} /> Cari
                </button>
              </div>

              {/* Inline search */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter cepat: deskripsi, kode akun, tanggal, atau nominal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-400 bg-white"
                />
              </div>

              <div className="text-xs text-slate-400 font-semibold">
                Menampilkan <b className="text-slate-600">{filteredJournals.length}</b> dari <b className="text-slate-600">{journals.length}</b> jurnal
                {totalPages > 1 && <span className="ml-2 text-slate-400">· Halaman {currentPage}/{totalPages}</span>}
              </div>
            </div>

            {/* Journal list */}
            <div className="space-y-2">
              {isLoading ? (
                <div className="text-center py-10 text-slate-500">Memuat data jurnal...</div>
              ) : filteredJournals.length === 0 ? (
                <div className="text-center py-10 text-slate-400 glass-panel rounded-3xl border border-slate-200">
                  Belum ada jurnal di periode / filter ini.
                </div>
              ) : (
                pagedJournals.map((journal) => {
                  const totalD = journal.journal_lines.reduce((s: number, l: any) => s + Number(l.debit_amount || 0), 0);
                  const isExpanded = expandedIds.has(journal.id);
                  return (
                    <div key={journal.id}
                      className="glass-panel rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:border-blue-200 transition-all">
                      {/* Header row - always visible */}
                      <div className="px-4 py-3 flex justify-between items-center gap-3">
                        <button onClick={() => toggleExpand(journal.id)} className="flex items-center gap-3 text-left flex-1 min-w-0">
                          {isExpanded
                            ? <ChevronDown size={16} className="text-blue-500 shrink-0" />
                            : <ChevronRight size={16} className="text-slate-400 shrink-0" />}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 text-sm truncate">{journal.description}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{journal.transaction_date}</p>
                          </div>
                        </button>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm font-bold font-mono text-slate-700 hidden sm:block">
                            Rp {totalD.toLocaleString("id-ID")}
                          </span>
                          <button onClick={() => openEditModal(journal)}
                            className="bg-white border border-slate-200 text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1 shadow-sm transition">
                            <Edit3 size={13} /> Edit
                          </button>
                          <button onClick={() => handleDelete(journal.id)}
                            className="bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1 shadow-sm transition">
                            <Trash2 size={13} /> Hapus
                          </button>
                        </div>
                      </div>

                      {/* Collapsible detail */}
                      {isExpanded && (
                        <div className="px-4 pb-3 border-t border-slate-100">
                          <table className="w-full text-sm text-left mt-2">
                            <thead className="text-slate-400 text-xs border-b border-slate-100">
                              <tr>
                                <th className="pb-2 font-semibold">Kode Akun</th>
                                <th className="pb-2 font-semibold text-right w-32">Debit</th>
                                <th className="pb-2 font-semibold text-right w-32">Kredit</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {journal.journal_lines.map((line: any, idx: number) => {
                                const accName = accounts.find((a) => a.account_code === line.account_code)?.account_name || "";
                                return (
                                  <tr key={idx} className="hover:bg-slate-50">
                                    <td className="py-2 text-slate-700">
                                      <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-xs mr-2">{line.account_code}</span>
                                      {accName}
                                    </td>
                                    <td className="py-2 text-right font-mono font-bold text-slate-800">
                                      {Number(line.debit_amount) > 0 ? line.debit_amount.toLocaleString("id-ID") : "-"}
                                    </td>
                                    <td className="py-2 text-right font-mono font-bold text-rose-600">
                                      {Number(line.credit_amount) > 0 ? line.credit_amount.toLocaleString("id-ID") : "-"}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >← Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .reduce<(number | string)[]>((acc, p, idx, arr) => {
                    if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, idx) =>
                    p === '...' ? (
                      <span key={`dots-${idx}`} className="px-2 text-slate-400">…</span>
                    ) : (
                      <button key={p}
                        onClick={() => setCurrentPage(p as number)}
                        className={`px-3 py-1.5 text-sm font-bold rounded-lg border ${
                          currentPage === p
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >{p}</button>
                    )
                  )
                }
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >Next →</button>
              </div>
            )}
          </div>
        )}

        {/* TAB INPUT CREATE */}
        {activeTab === "input" && (
          <div className="glass-panel p-5 md:p-8 rounded-3xl shadow-sm border border-slate-200 animate-in fade-in space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Tanggal Jurnal</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Keterangan / Deskripsi</label>
                <input
                  type="text"
                  placeholder="Misal: Penyesuaian penyusutan aset bulan Januari"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 font-semibold"
                />
              </div>
            </div>

            <div className="pt-4">
              <h3 className="font-bold text-slate-700 mb-4 border-b border-slate-100 pb-2">Rincian Transaksi</h3>
              {renderLinesEditor(lines, false)}
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSave}
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl font-bold flex justify-center items-center gap-2 shadow-lg shadow-blue-200 active:scale-95 transition-all"
              >
                <Save size={20} /> Simpan Jurnal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}