"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Book, Calendar, Filter, Wallet, Trash2, Edit3, X, AlertCircle, Plus, Save } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import SearchableSelect from "@/components/SearchableSelect"; 
import { toast } from "sonner";

type Transaction = {
  journal_id?: number;
  entry_type?: string;
  date: string;
  description: string;
  ref: string;
  debit: number;
  credit: number;
  balance: number;
};

type Account = {
  account_code: string;
  account_name: string;
};

interface JournalLine {
  id: number;
  account_code: string;
  debit: number | string;
  credit: number | string;
}

const toLocalISOString = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
};

export default function LedgerPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState("");

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); 
    return toLocalISOString(d);
  });
  const [endDate, setEndDate] = useState(() => toLocalISOString(new Date()));
  const [ledgerData, setLedgerData] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  // --- State untuk Modal Edit Jurnal ---
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLines, setEditLines] = useState<JournalLine[]>([]);

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);
  };
  const formatTanggal = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };

  const fetchAccounts = async () => {
    api.get("/accounts").then((res) => {
      setAccounts(res.data);
      if (res.data.length > 0) setSelectedAccount(res.data[0].account_code);
    });
  };

  const fetchLedger = async () => {
    if (!selectedAccount) return;
    setLoading(true);
    try {
      const res = await api.get(`/ledger`, {
        params: { account_code: selectedAccount, start_date: startDate, end_date: endDate },
      });
      setLedgerData(res.data.transactions);
    } catch (err) {
      toast.error("Gagal memuat data buku besar");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    fetchLedger();
  }, [selectedAccount, startDate, endDate]);

  // --- FUNGSI HAPUS ---
  const handleDelete = async (journalId: number | undefined) => {
    if (!journalId) return;
    if (!confirm("Peringatan: Menghapus baris ini akan menghapus seluruh sisi Jurnal terkait (Double Entry). Anda yakin?")) return;
    
    const tid = toast.loading("Menghapus jurnal...");
    try {
      await api.delete(`/journal-entries/${journalId}`);
      toast.success("Jurnal berhasil dihapus", { id: tid });
      fetchLedger(); 
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Gagal menghapus jurnal", { id: tid });
    }
  };

  // --- FUNGSI EDIT JURNAL ---
  const handleEditClick = async (journalId: number) => {
    const tid = toast.loading("Memuat data jurnal...");
    try {
      const res = await api.get(`/journal-entries/${journalId}`);
      const journal = res.data;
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
      toast.dismiss(tid);
    } catch (error) {
      toast.error("Gagal memuat jurnal", { id: tid });
    }
  };

  const calculateTotals = (currentLines: JournalLine[]) => {
    const totalDebit = currentLines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
    const totalCredit = currentLines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
    return { totalDebit, totalCredit, isBalanced: totalDebit === totalCredit && totalDebit > 0 };
  };

  const handleUpdateLine = (id: number, field: "account_code" | "debit" | "credit", value: any) => {
    setEditLines(
      editLines.map((l) => {
        if (l.id === id) {
          const updated = { ...l, [field]: value };
          if (field === "debit" && Number(value) > 0) updated.credit = 0;
          if (field === "credit" && Number(value) > 0) updated.debit = 0;
          return updated;
        }
        return l;
      })
    );
  };

  const handleRemoveLine = (id: number) => {
    if (editLines.length > 2) setEditLines(editLines.filter((l) => l.id !== id));
  };

  const handleAddLine = () => {
    setEditLines([...editLines, { id: Date.now(), account_code: "", debit: 0, credit: 0 }]);
  };

  const handleUpdateSave = async () => {
    if (!editDescription.trim()) return toast.error("Keterangan jurnal wajib diisi!");
    const { isBalanced } = calculateTotals(editLines);
    if (!isBalanced) return toast.error("Total Debit dan Kredit harus seimbang (Balance)!");

    const payload = {
      transaction_date: editDate,
      description: editDescription,
      lines: editLines
        .map((l) => ({ account_code: l.account_code, debit: Number(l.debit), credit: Number(l.credit) }))
        .filter((l) => l.account_code && (l.debit > 0 || l.credit > 0)),
    };

    const tid = toast.loading("Memperbarui jurnal...");
    try {
      await api.put(`/manual-journals/${editId}`, payload);
      toast.success("Jurnal berhasil diperbarui!", { id: tid });
      setIsEditModalOpen(false);
      fetchLedger(); // Refresh
    } catch (error) {
      toast.error("Gagal memperbarui jurnal.", { id: tid });
    }
  };

  const accountOptions = accounts.map((a) => ({ value: a.account_code, label: `${a.account_code} - ${a.account_name}` }));

  return (
    <div className="min-h-screen bg-transparent font-sans text-slate-800 p-4 md:p-8">
      
      {/* --- MODAL EDIT JURNAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200/50 flex justify-between items-center bg-slate-50/50 rounded-t-3xl">
              <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Edit3 size={20} className="text-blue-600" /> Edit Jurnal
              </h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:bg-slate-200 p-1.5 rounded-lg"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Tanggal Jurnal</label>
                  <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 font-bold" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Keterangan / Deskripsi</label>
                  <input type="text" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 font-semibold" />
                </div>
              </div>
              
              <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5">
                <div className="space-y-4">
                  <div className="hidden md:flex gap-3 px-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <div className="flex-1">Pilih Akun Perkiraan (COA)</div>
                    <div className="w-40 text-right">Debit (Rp)</div>
                    <div className="w-40 text-right">Kredit (Rp)</div>
                    <div className="w-10"></div>
                  </div>

                  {editLines.map((line) => (
                    <div key={line.id} className="flex flex-col md:flex-row gap-3 items-center bg-slate-50 p-3 md:p-2 rounded-xl border border-slate-200">
                      <div className="w-full md:flex-1">
                        <select value={line.account_code} onChange={(e) => handleUpdateLine(line.id, "account_code", e.target.value)} className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-semibold text-slate-700">
                          <option value="" disabled>-- Pilih Akun --</option>
                          {accounts.map((a) => (<option key={a.account_code} value={a.account_code}>{a.account_code} - {a.account_name}</option>))}
                        </select>
                      </div>
                      <div className="w-full md:w-40">
                        <input type="number" value={line.debit || ""} onFocus={(e) => e.target.select()} onChange={(e) => handleUpdateLine(line.id, "debit", e.target.value)} placeholder="0" className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 md:text-right font-mono font-bold" />
                      </div>
                      <div className="w-full md:w-40">
                        <input type="number" value={line.credit || ""} onFocus={(e) => e.target.select()} onChange={(e) => handleUpdateLine(line.id, "credit", e.target.value)} placeholder="0" className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500 md:text-right font-mono font-bold text-rose-600" />
                      </div>
                      <button onClick={() => handleRemoveLine(line.id)} className="w-full md:w-10 p-2.5 text-slate-400 hover:text-red-500 bg-white border border-slate-200 md:border-none rounded-lg flex justify-center items-center"><Trash2 size={18} /></button>
                    </div>
                  ))}

                  <button onClick={handleAddLine} className="text-blue-600 hover:text-blue-800 font-bold text-sm flex items-center gap-1 mt-2 px-2 py-1"><Plus size={16} /> Tambah Baris Jurnal</button>

                  <div className="mt-6 border-t border-slate-200 pt-4 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                    {!calculateTotals(editLines).isBalanced && (calculateTotals(editLines).totalDebit > 0 || calculateTotals(editLines).totalCredit > 0) ? (
                      <div className="bg-rose-50 text-rose-600 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 border border-rose-100">
                        <AlertCircle size={16} /> Selisih: Rp {Math.abs(calculateTotals(editLines).totalDebit - calculateTotals(editLines).totalCredit).toLocaleString("id-ID")}
                      </div>
                    ) : (<div></div>)}
                    <div className="flex gap-6 w-full md:w-auto bg-slate-800 text-white p-4 rounded-xl shadow-inner">
                      <div className="flex-1 md:flex-none">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Total Debit</p>
                        <p className="text-lg font-mono font-bold">Rp {calculateTotals(editLines).totalDebit.toLocaleString("id-ID")}</p>
                      </div>
                      <div className="flex-1 md:flex-none">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Total Kredit</p>
                        <p className="text-lg font-mono font-bold">Rp {calculateTotals(editLines).totalCredit.toLocaleString("id-ID")}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-200/50 bg-slate-50/50 flex justify-end gap-3 rounded-b-3xl">
              <button onClick={() => setIsEditModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-200">Batal</button>
              <button onClick={handleUpdateSave} className="px-8 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md flex items-center gap-2">
                <Save size={18} /> Perbarui Jurnal
              </button>
            </div>
          </div>
        </div>
      )}
      {/* --- END MODAL --- */}

      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2.5 glass-panel rounded-xl shadow-sm border border-slate-200 hover:text-indigo-600 transition group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Book className="text-blue-600" size={28} /> Buku Besar
              </h1>
              <p className="text-slate-500 text-sm mt-1">Pantau detail mutasi dan histori saldo per akun</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-4 items-end z-20 relative">
          <div className="w-full lg:flex-1 relative z-30">
            <label className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2 ml-1">
              <Wallet size={14} /> Pilih Akun (Ketik untuk cari)
            </label>
            <SearchableSelect options={accountOptions} value={selectedAccount} onChange={(val) => setSelectedAccount(String(val))} placeholder="Ketik kode atau nama akun..." className="w-full shadow-sm" />
          </div>

          <div className="w-full lg:w-auto flex items-center bg-transparent border border-slate-300 p-1.5 rounded-2xl overflow-hidden relative z-10">
            <div className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50/50 rounded-xl transition">
              <Calendar size={18} className="text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">Dari Tanggal</span>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full cursor-pointer" />
              </div>
            </div>
            <div className="w-px h-8 bg-slate-200 mx-1 shrink-0"></div>
            <div className="flex items-center gap-2 px-3 py-1.5 hover:bg-white rounded-lg transition">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">Sampai Tanggal</span>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full cursor-pointer" />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="overflow-x-auto max-h-[60vh] relative custom-scrollbar">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/90 backdrop-blur-md text-slate-500 font-bold uppercase text-[11px] tracking-wider border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-4 whitespace-nowrap w-[15%]">Tanggal</th>
                  <th className="p-4 whitespace-nowrap w-[10%]">Ref</th>
                  <th className="p-4 whitespace-nowrap w-[30%]">Keterangan</th>
                  <th className="p-4 text-right whitespace-nowrap w-[12%]">Debit</th>
                  <th className="p-4 text-right whitespace-nowrap w-[12%]">Kredit</th>
                  <th className="p-4 text-right whitespace-nowrap w-[13%] bg-slate-100/50">Saldo</th>
                  <th className="p-4 text-center whitespace-nowrap w-[8%]">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {loading ? (
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td className="p-4"><Skeleton className="h-5 w-[80px]" /></td>
                      <td className="p-4"><Skeleton className="h-5 w-[50px]" /></td>
                      <td className="p-4"><Skeleton className="h-5 w-[220px]" /></td>
                      <td className="p-4 text-right"><Skeleton className="h-5 w-[90px]" /></td>
                      <td className="p-4 text-right"><Skeleton className="h-5 w-[90px]" /></td>
                      <td className="p-4 text-right bg-slate-50/50"><Skeleton className="h-5 w-[110px]" /></td>
                      <td className="p-4 text-center"><Skeleton className="h-6 w-6 rounded-full mx-auto" /></td>
                    </tr>
                  ))
                ) : ledgerData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-16 text-center text-slate-400">
                      <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Filter className="text-slate-300" size={32} />
                      </div>
                      <p className="font-medium text-slate-500">Tidak ada transaksi pada periode ini.</p>
                      <p className="text-xs mt-1">Coba sesuaikan rentang tanggal pencarian.</p>
                    </td>
                  </tr>
                ) : (
                  ledgerData.map((row, idx) => {
                    const isOpeningBalance = row.description.toLowerCase().includes("saldo awal");
                    // HANYA MENGIZINKAN EDIT JIKA TIPE JURNAL ADALAH "MANUAL" 
                    // (Mencegah kerusakan link data jika mengedit jurnal otomatis dari modul Penjualan/Pembelian)
                    const isEditable = row.entry_type === "MANUAL";

                    return (
                      <tr key={idx} className={`hover:bg-blue-50/30 transition-colors duration-150 group ${isOpeningBalance ? "bg-indigo-50/40" : "even:bg-slate-50/50"}`}>
                        <td className="p-4 font-medium whitespace-nowrap text-slate-700">{formatTanggal(row.date)}</td>
                        <td className="p-4">
                          {row.ref && row.ref !== "-" ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-white text-slate-500 border border-slate-200 shadow-sm">{row.ref}</span>
                          ) : (<span className="text-slate-300">-</span>)}
                        </td>
                        <td className="p-4 text-slate-800">
                          <span className={isOpeningBalance ? "font-bold text-indigo-700 text-xs uppercase tracking-wide" : ""}>{row.description}</span>
                        </td>
                        <td className="p-4 text-right font-mono font-medium">{row.debit > 0 ? <span className="text-emerald-600">{formatRupiah(row.debit)}</span> : <span className="text-slate-300">-</span>}</td>
                        <td className="p-4 text-right font-mono font-medium">{row.credit > 0 ? <span className="text-rose-600">{formatRupiah(row.credit)}</span> : <span className="text-slate-300">-</span>}</td>
                        <td className="p-4 text-right font-mono font-bold text-slate-800 bg-slate-50/50">{formatRupiah(row.balance)}</td>
                        <td className="p-4 text-center">
                          {!isOpeningBalance && row.journal_id && isEditable && (
                            <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleEditClick(row.journal_id!)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition" title="Edit Jurnal">
                                <Edit3 size={16} />
                              </button>
                              <button onClick={() => handleDelete(row.journal_id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition" title="Hapus Jurnal">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}