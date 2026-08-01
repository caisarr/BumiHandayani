"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { CreditCard, Search, Plus, Trash2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

interface Debt {
  id: number;
  debt_number: string;
  creditor_name: string;
  description: string;
  amount: number;
  transaction_date: string;
  status: string;
}

export default function DebtsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    debt_number: `UTG-${new Date().getTime().toString().slice(-6)}`,
    transaction_date: new Date().toISOString().split("T")[0],
    creditor_name: "",
    description: "",
    amount: 0,
  });

  const { data: debts = [], isLoading } = useQuery<Debt[]>({
    queryKey: ["debts"],
    queryFn: async () => {
      const res = await api.get("/debts");
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newDebt: any) => {
      await api.post("/debts", newDebt);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["debts"] });
      toast.success("Catatan utang berhasil ditambahkan");
      setIsModalOpen(false);
      setFormData({
        debt_number: `UTG-${new Date().getTime().toString().slice(-6)}`,
        transaction_date: new Date().toISOString().split("T")[0],
        creditor_name: "",
        description: "",
        amount: 0,
      });
    },
    onError: () => toast.error("Gagal menambahkan utang"),
  });

  const handleStatusToggle = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "Paid" ? "Unpaid" : "Paid";
    try {
      await api.put(`/debts/${id}/status`, { status: newStatus });
      queryClient.invalidateQueries({ queryKey: ["debts"] });
      toast.success(`Status diubah menjadi ${newStatus === "Paid" ? "Lunas" : "Belum Lunas"}`);
    } catch (error) {
      toast.error("Gagal mengubah status");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus catatan utang ini?")) return;
    try {
      await api.delete(`/debts/${id}`);
      queryClient.invalidateQueries({ queryKey: ["debts"] });
      toast.success("Catatan dihapus");
    } catch (error) {
      toast.error("Gagal menghapus catatan");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.creditor_name || formData.amount <= 0) {
      toast.error("Nama kreditur dan jumlah utang wajib diisi");
      return;
    }
    createMutation.mutate(formData);
  };

  const filteredDebts = debts.filter((d) =>
    d.creditor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.debt_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUtang = debts.filter(d => d.status === "Unpaid").reduce((acc, curr) => acc + Number(curr.amount), 0);

  // B4: Aging Analysis
  const now = new Date();
  const aging = {
    "0-30": 0,
    "31-60": 0,
    ">60": 0
  };

  debts.filter(d => d.status === "Unpaid").forEach(d => {
    const trxDate = new Date(d.transaction_date);
    const diffTime = Math.abs(now.getTime() - trxDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 30) aging["0-30"] += Number(d.amount);
    else if (diffDays <= 60) aging["31-60"] += Number(d.amount);
    else aging[">60"] += Number(d.amount);
  });

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2">
              <CreditCard className="text-indigo-500" size={24} />
              Catatan Utang
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">Pantau tagihan dan utang yang belum dibayar (Hanya Pencatatan).</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus size={16} className="mr-2" /> Tambah Utang
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="glass-panel p-4 rounded-2xl md:col-span-1 flex items-center gap-3">
            <div className="relative flex-1">
              <Input
                placeholder="Cari utang..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-50 border-slate-200"
              />
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
          <div className="rounded-2xl p-4 bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/20">
            <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Total Utang Berjalan</p>
            <p className="text-xl font-black mt-1 leading-tight">{formatRupiah(totalUtang)}</p>
          </div>
          <div className="rounded-2xl p-4 bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-lg shadow-amber-500/20">
            <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Umur 0-30 Hari</p>
            <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(aging["0-30"])}</p>
          </div>
          <div className="rounded-2xl p-4 bg-gradient-to-br from-rose-600 to-rose-700 text-white shadow-lg shadow-rose-600/20">
            <p className="text-[10px] uppercase font-black tracking-widest opacity-80">Umur &gt;30 Hari (Overdue)</p>
            <p className="text-lg font-black mt-1 leading-tight">{formatRupiah(aging["31-60"] + aging[">60"])}</p>
          </div>
        </div>

        <div className="glass-panel rounded-3xl overflow-hidden min-h-[500px]">
          {isLoading ? (
            <div className="p-4 space-y-4">
              <Skeleton className="w-full h-12" />
              <Skeleton className="w-full h-12" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px] table-premium">
                <thead>
                  <tr className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <th className="p-4 pl-5">Nomor / Tanggal</th>
                    <th className="p-4">Kreditur (Pihak Yang Diutangi)</th>
                    <th className="p-4">Deskripsi</th>
                    <th className="p-4 text-right">Jumlah</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDebts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">Tidak ada data catatan utang.</td>
                    </tr>
                  ) : (
                    filteredDebts.map((debt) => (
                      <tr key={debt.id} className="hover:bg-indigo-50/50 transition-colors border-b border-slate-100">
                        <td className="p-4 pl-5">
                          <span className="font-bold text-indigo-600 block">{debt.debt_number}</span>
                          <span className="text-xs text-slate-500">{debt.transaction_date}</span>
                        </td>
                        <td className="p-4 font-semibold text-slate-700">{debt.creditor_name}</td>
                        <td className="p-4 text-sm text-slate-600">{debt.description || "-"}</td>
                        <td className="p-4 text-right font-mono font-bold text-slate-700">
                          {formatRupiah(debt.amount)}
                        </td>
                        <td className="p-4 text-center">
                          {debt.status === "Paid" ? (
                            <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded">LUNAS</span>
                          ) : (
                            <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-1 rounded">BELUM LUNAS</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleStatusToggle(debt.id, debt.status)}
                              className={`p-2 rounded-lg transition ${debt.status === "Paid" ? "text-emerald-500 hover:bg-emerald-50" : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"}`}
                              title={debt.status === "Paid" ? "Batalkan Lunas" : "Tandai Lunas"}
                            >
                              {debt.status === "Paid" ? <CheckCircle size={18} /> : <CheckCircle size={18} />}
                            </button>
                            <button
                              onClick={() => handleDelete(debt.id)}
                              className="text-slate-400 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 p-2 rounded-lg transition"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Tambah Catatan Utang Baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Tanggal</label>
              <Input
                type="date"
                required
                value={formData.transaction_date}
                onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Kreditur (Beli dari mana/siapa)</label>
              <Input
                required
                placeholder="Contoh: Toko Bangunan Jaya"
                value={formData.creditor_name}
                onChange={(e) => setFormData({ ...formData, creditor_name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Deskripsi / Catatan Barang</label>
              <Input
                placeholder="Contoh: Beli Pipa dan Semen"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Jumlah Utang (Rp)</label>
              <Input
                type="number"
                required
                min="0"
                value={formData.amount || ""}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Menyimpan..." : "Simpan Catatan Utang"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}