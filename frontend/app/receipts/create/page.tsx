"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Save, Loader2, User } from "lucide-react"; // Tambah Icon User
import { useRouter } from "next/navigation";
import CurrencyInput from "@/components/CurrencyInput";

export default function CreateManualReceiptPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // State Form (Ditambah recipient_name)
  const [form, setForm] = useState({
    receipt_number: "",
    transaction_date: new Date().toISOString().split("T")[0],
    received_from: "",
    amount: 0,
    description: "",
    recipient_name: "Admin Keuangan", // Default Value
  });

  // Auto-generate number on load
  useEffect(() => {
    api
      .get("/manual-receipts/next-number")
      .then((res) => {
        if (res.data?.next_number) {
          setForm((prev) => ({
            ...prev,
            receipt_number: res.data.next_number,
          }));
        }
      })
      .catch((err) => console.error("Gagal ambil nomor otomatis", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/manual-receipts", form);
      alert("Kuitansi manual berhasil disimpan.");
      router.push("/receipts");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan kuitansi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 flex justify-center items-start">
      <div className="glass-panel w-full max-w-2xl rounded-3xl shadow-lg border border-slate-200 p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 border-b border-slate-200/50 pb-6">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-slate-100 rounded-full transition"
            type="button"
          >
            <ArrowLeft className="text-slate-500" />
          </button>
          <h1 className="text-xl font-bold text-slate-800">
            Buat Kuitansi Manual
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                No. Kuitansi
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 bg-transparent border border-slate-300 rounded-xl font-mono font-bold uppercase transition focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.receipt_number}
                onChange={(e) =>
                  setForm({ ...form, receipt_number: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Tanggal
              </label>
              <input
                type="date"
                required
                className="w-full px-4 py-2 bg-transparent border border-slate-300 rounded-xl transition focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.transaction_date}
                onChange={(e) =>
                  setForm({ ...form, transaction_date: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Diterima Dari (Penyetor)
            </label>
            <input
              type="text"
              required
              placeholder="Nama Penyetor / Pelanggan"
              className="w-full px-4 py-2 bg-transparent border border-slate-300 rounded-xl transition focus:ring-2 focus:ring-blue-500 outline-none"
              value={form.received_from}
              onChange={(e) =>
                setForm({ ...form, received_from: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Uang Sejumlah (Rp)
            </label>
            <div className="p-1.5 border border-slate-300 rounded-xl focus-within:ring-2 focus-within:ring-blue-500 transition-all bg-transparent">
              <CurrencyInput
                value={form.amount}
                onValueChange={(values) => {
                  setForm({ ...form, amount: values.floatValue || 0 });
                }}
                placeholder="0"
                className="w-full px-3 py-2 text-lg font-bold text-emerald-700 outline-none bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Untuk Pembayaran / Keterangan
            </label>
            <textarea
              required
              rows={3}
              placeholder="Contoh: Pembayaran DP Katering..."
              className="w-full px-4 py-2 bg-transparent border border-slate-300 rounded-xl transition focus:ring-2 focus:ring-blue-500 outline-none"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          {/* INPUT PENERIMA BARU */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Nama Yayasan Penerima
            </label>
            <div className="relative">
              <User
                className="absolute left-3 top-2.5 text-slate-400"
                size={18}
              />
              <input
                type="text"
                required
                placeholder="Nama Admin yang bertanda tangan"
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl bg-transparent focus:bg-white transition-colors focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.recipient_name}
                onChange={(e) =>
                  setForm({ ...form, recipient_name: e.target.value })
                }
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Save size={20} />
              )}
              Simpan Kuitansi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
