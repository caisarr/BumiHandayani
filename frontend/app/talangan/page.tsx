"use client";
import { useState, useEffect, Suspense } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft, Plus, Loader2, Save, CheckCircle, XCircle,
  Trash2, ClipboardList, FilePlus, Clock, AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";

type Contact = { id: number; name: string; };
type TalanganItem = { description: string; quantity: number; unit_price: number; };
type Talangan = {
  id: number;
  talangan_number: string;
  talangan_date: string;
  status: string;
  total_amount: number;
  notes: string;
  contacts: { name: string } | null;
  delivery_orders: { do_number: string } | null;
  talangan_items: { description: string; quantity: number; unit_price: number; subtotal: number; products?: { name: string } }[];
};

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  Pending:  { color: "bg-amber-100 text-amber-700 border-amber-200",   icon: <Clock size={12} /> },
  Approved: { color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: <CheckCircle size={12} /> },
  Rejected: { color: "bg-rose-100 text-rose-600 border-rose-200",      icon: <XCircle size={12} /> },
};

function TalanganContent() {
  const searchParams = useSearchParams();
  const doId = searchParams.get("do_id");

  const [activeTab, setActiveTab] = useState<"ajukan" | "persetujuan">(
    doId ? "ajukan" : "persetujuan"
  );
  const [talanganList, setTalanganList] = useState<Talangan[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Form state
  const [contactId, setContactId] = useState("");
  const [talDate, setTalDate] = useState(new Date().toISOString().split("T")[0]);
  const [talNotes, setTalNotes] = useState("");
  const [items, setItems] = useState<TalanganItem[]>([
    { description: "", quantity: 1, unit_price: 0 },
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, cRes] = await Promise.all([
        api.get("/talangan"),
        api.get("/contacts"),
      ]);
      setTalanganList(tRes.data);
      setContacts(cRes.data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const updateItem = (i: number, field: keyof TalanganItem, val: any) => {
    const updated = [...items];
    (updated[i] as any)[field] = val;
    setItems(updated);
  };

  const total = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);

  const resetForm = () => {
    setContactId("");
    setTalDate(new Date().toISOString().split("T")[0]);
    setTalNotes("");
    setItems([{ description: "", quantity: 1, unit_price: 0 }]);
  };

  const handleSubmit = async () => {
    if (!contactId) return toast.error("Pilih dapur terlebih dahulu");
    if (items.some((i) => !i.description.trim()))
      return toast.error("Isi deskripsi barang untuk setiap item");
    setSaving(true);
    try {
      const res = await api.post("/talangan", {
        contact_id: parseInt(contactId),
        do_id: doId ? parseInt(doId) : null,
        talangan_date: talDate,
        notes: talNotes,
        items,
      });
      toast.success(`Talangan berhasil diajukan — menunggu approval Bendahara`);
      resetForm();
      setActiveTab("persetujuan");
      fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal mengajukan talangan");
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (id: number, action: "approve" | "reject") => {
    setProcessingId(id);
    try {
      await api.patch(`/talangan/${id}/${action}`);
      toast.success(
        action === "approve"
          ? "Talangan disetujui — stok diperbarui"
          : "Talangan ditolak"
      );
      fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal memproses");
    } finally {
      setProcessingId(null);
    }
  };

  const pending = talanganList.filter((t) => t.status === "Pending");
  const processed = talanganList.filter((t) => t.status !== "Pending");

  const contactOptions = contacts.map(c => ({ value: c.id, label: c.name }));

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/surat-jalan"
            className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Talangan Dapur</h1>
            <p className="text-slate-500 text-sm">
              Pembelian eksternal dapur yang ditagihkan ke koperasi
            </p>
          </div>
          {pending.length > 0 && activeTab === "ajukan" && (
            <button
              onClick={() => setActiveTab("persetujuan")}
              className="ml-auto flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-amber-100 transition"
            >
              <AlertCircle size={16} />
              {pending.length} menunggu approval
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl mb-6 w-fit">
          <button
            onClick={() => setActiveTab("ajukan")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "ajukan"
                ? "bg-white text-amber-600 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <FilePlus size={16} />
            Ajukan Talangan
          </button>
          <button
            onClick={() => setActiveTab("persetujuan")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "persetujuan"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <ClipboardList size={16} />
            Panel Persetujuan
            {pending.length > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {pending.length}
              </span>
            )}
          </button>
        </div>

        {/* ─── TAB: AJUKAN ─── */}
        {activeTab === "ajukan" && (
          <div className="glass-panel rounded-3xl border border-amber-200 bg-white shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center">
                <FilePlus size={18} className="text-amber-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Form Pengajuan Talangan</h2>
                <p className="text-xs text-slate-400">
                  Untuk PIC Dapur · Pastikan ada nota fisik untuk diserahkan ke Bendahara
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Nama Dapur *
                </label>
                <SearchableSelect
                  value={contactId}
                  onChange={(val) => setContactId(String(val))}
                  options={contactOptions}
                  placeholder="-- Pilih Dapur --"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Tanggal Pembelian
                </label>
                <input
                  type="date"
                  value={talDate}
                  onChange={(e) => setTalDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Keterangan
                </label>
                <input
                  value={talNotes}
                  onChange={(e) => setTalNotes(e.target.value)}
                  placeholder="Keperluan talangan, lokasi beli, dll."
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            {/* Items Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden mb-5">
              <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase">Daftar Barang yang Dibeli</p>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-slate-400 font-bold uppercase border-b border-slate-100">
                    <th className="p-3 text-left">Deskripsi Barang</th>
                    <th className="p-3 w-24 text-center">Qty</th>
                    <th className="p-3 w-36 text-right">Harga Satuan</th>
                    <th className="p-3 w-36 text-right">Subtotal</th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="p-2">
                        <input
                          value={item.description}
                          onChange={(e) => updateItem(i, "description", e.target.value)}
                          placeholder="Nama barang yang dibeli di luar..."
                          className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:border-amber-400"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateItem(i, "quantity", parseFloat(e.target.value) || 0)}
                          className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none font-bold"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          value={item.unit_price}
                          onChange={(e) => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)}
                          className="w-full border border-slate-200 rounded-lg p-2 text-right text-sm focus:outline-none font-mono"
                        />
                      </td>
                      <td className="p-3 text-right text-sm font-mono font-bold text-slate-700">
                        Rp {(item.quantity * item.unit_price).toLocaleString()}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                          disabled={items.length === 1}
                          className="text-slate-300 hover:text-rose-500 p-1 rounded transition disabled:opacity-30"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setItems([...items, { description: "", quantity: 1, unit_price: 0 }])}
                className="text-amber-600 text-sm font-bold hover:bg-amber-50 px-3 py-2 rounded-lg border border-dashed border-amber-300 transition flex items-center gap-1"
              >
                <Plus size={14} /> Tambah Barang
              </button>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-xs text-slate-400 uppercase font-bold">Total Talangan</p>
                  <p className="text-2xl font-black text-amber-600 font-mono">
                    Rp {total.toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 disabled:bg-slate-300 transition flex items-center gap-2 shadow-md shadow-amber-200"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Kirim Pengajuan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: PERSETUJUAN ─── */}
        {activeTab === "persetujuan" && (
          <div className="space-y-4">
            {/* Pending Section */}
            {pending.length > 0 && (
              <div className="glass-panel rounded-3xl border border-amber-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-amber-50 border-b border-amber-200 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center">
                    <Clock size={15} className="text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-amber-800">Menunggu Persetujuan Bendahara</p>
                    <p className="text-xs text-amber-600">{pending.length} talangan perlu ditindaklanjuti</p>
                  </div>
                </div>
                <div className="divide-y divide-amber-100">
                  {pending.map((tal) => (
                    <div key={tal.id} className="p-5 hover:bg-amber-50/30 transition">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-black text-slate-800">{tal.talangan_number}</span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-sm font-bold text-slate-600">{tal.contacts?.name}</span>
                          </div>
                          <p className="text-xs text-slate-400 mb-2">
                            {new Date(tal.talangan_date).toLocaleDateString("id-ID", {
                              day: "2-digit", month: "long", year: "numeric"
                            })}
                            {tal.delivery_orders && ` · Ref SJ: ${tal.delivery_orders.do_number}`}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {tal.talangan_items?.map((item, i) => (
                              <span
                                key={i}
                                className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg"
                              >
                                {item.description} × {item.quantity} = Rp {Number(item.subtotal).toLocaleString()}
                              </span>
                            ))}
                          </div>
                          <p className="text-lg font-black text-amber-700">
                            Total: Rp {Number(tal.total_amount).toLocaleString()}
                          </p>
                          {tal.notes && (
                            <p className="text-xs text-slate-500 mt-1 italic">"{tal.notes}"</p>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => handleAction(tal.id, "approve")}
                            disabled={processingId === tal.id}
                            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm disabled:bg-slate-300"
                          >
                            {processingId === tal.id
                              ? <Loader2 size={14} className="animate-spin" />
                              : <CheckCircle size={14} />}
                            Setujui
                          </button>
                          <button
                            onClick={() => handleAction(tal.id, "reject")}
                            disabled={processingId === tal.id}
                            className="flex items-center gap-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-4 py-2 rounded-xl text-sm font-bold transition disabled:opacity-50"
                          >
                            <XCircle size={14} /> Tolak
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History Section */}
            <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <p className="font-bold text-slate-700 flex items-center gap-2">
                  <ClipboardList size={16} className="text-slate-400" />
                  Riwayat Talangan
                </p>
              </div>
              {loading ? (
                <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-300" size={28} /></div>
              ) : processed.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-sm">Belum ada riwayat talangan.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {processed.map((tal) => {
                    const cfg = statusConfig[tal.status] || { color: "bg-slate-100 text-slate-600 border-slate-200", icon: null };
                    return (
                      <div key={tal.id} className="p-5 hover:bg-slate-50/60 transition">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-bold text-slate-700">{tal.talangan_number}</span>
                              <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>
                                {cfg.icon} {tal.status}
                              </span>
                            </div>
                            <p className="text-sm text-slate-500">{tal.contacts?.name} · Rp {Number(tal.total_amount).toLocaleString()}</p>
                          </div>
                          <p className="text-xs text-slate-400">
                            {new Date(tal.talangan_date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {pending.length === 0 && !loading && (
              <div className="text-center py-4 text-sm text-emerald-600 font-medium">
                Semua talangan sudah ditindaklanjuti.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TalanganPage() {
  return (
    <Suspense fallback={<div className="p-12 flex justify-center"><Loader2 className="animate-spin" size={28} /></div>}>
      <TalanganContent />
    </Suspense>
  );
}
