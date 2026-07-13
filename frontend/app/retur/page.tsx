"use client";
import { useState, useEffect, Suspense } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft, Loader2, Save, CheckCircle, XCircle, Trash2, Plus,
  AlertTriangle, ClipboardList, FilePlus, Clock, PackageX, Timer
} from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";

type Product = { id: number; name: string; };
type Contact = { id: number; name: string; };
type ReturItem = { product_id: number; quantity: number; reason: string; };
type Retur = {
  id: number;
  retur_number: string;
  retur_date: string;
  status: string;
  notes: string;
  contacts: { name: string } | null;
  delivery_orders: { do_number: string; delivery_date: string } | null;
  retur_items: { quantity: number; reason: string; products?: { name: string }; product_id: number }[];
};

const RETUR_REASONS = [
  "Barang rusak / cacat",
  "Tidak sesuai pesanan",
  "Kualitas di bawah standar",
  "Sudah melewati batas expired",
  "Jumlah kurang dari yang dikirim",
  "Lainnya",
];

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  Pending:  { color: "bg-amber-100 text-amber-700 border-amber-200",       icon: <Clock size={12} /> },
  Approved: { color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: <CheckCircle size={12} /> },
  Rejected: { color: "bg-rose-100 text-rose-600 border-rose-200",          icon: <XCircle size={12} /> },
};

function ReturContent() {
  const searchParams = useSearchParams();
  const doId = searchParams.get("do_id");

  const [activeTab, setActiveTab] = useState<"ajukan" | "persetujuan">(
    doId ? "ajukan" : "persetujuan"
  );
  const [returList, setReturList] = useState<Retur[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Form state
  const [contactId, setContactId] = useState("");
  const [returNotes, setReturNotes] = useState("");
  const [items, setItems] = useState<ReturItem[]>([
    { product_id: 0, quantity: 1, reason: "" },
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rRes, cRes, pRes] = await Promise.all([
        api.get("/retur"),
        api.get("/contacts"),
        api.get("/products"),
      ]);
      setReturList(rRes.data);
      setContacts(cRes.data);
      setProducts(pRes.data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const updateItem = (i: number, field: keyof ReturItem, val: any) => {
    const updated = [...items];
    (updated[i] as any)[field] = val;
    setItems(updated);
  };

  const handleSubmit = async () => {
    if (!doId) return toast.error("Retur harus berdasarkan Surat Jalan. Buka halaman Surat Jalan terlebih dahulu.");
    if (!contactId) return toast.error("Pilih dapur yang mengajukan retur");
    if (items.some((i) => !i.product_id || i.quantity <= 0))
      return toast.error("Lengkapi semua produk dan kuantitas yang diretur");
    if (items.some((i) => !i.reason))
      return toast.error("Pilih alasan untuk setiap item");

    setSaving(true);
    try {
      await api.post("/retur", {
        do_id: parseInt(doId),
        contact_id: parseInt(contactId),
        notes: returNotes,
        items,
      });
      toast.success("Retur berhasil diajukan — menunggu persetujuan Admin Pengadaan");
      setContactId("");
      setReturNotes("");
      setItems([{ product_id: 0, quantity: 1, reason: "" }]);
      setActiveTab("persetujuan");
      fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal mengajukan retur");
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (id: number, action: "approve" | "reject") => {
    setProcessingId(id);
    try {
      await api.patch(`/retur/${id}/${action}`);
      toast.success(
        action === "approve"
          ? "Retur disetujui — stok dikembalikan ke gudang"
          : "Retur ditolak"
      );
      fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal memproses");
    } finally {
      setProcessingId(null);
    }
  };

  const pending = returList.filter((r) => r.status === "Pending");
  const processed = returList.filter((r) => r.status !== "Pending");

  // Cek apakah masih dalam window 24 jam (untuk info display)
  const isWithin24h = (dateStr: string) => {
    const diff = new Date().getTime() - new Date(dateStr).getTime();
    return diff < 24 * 60 * 60 * 1000;
  };

  const contactOptions = contacts.map(c => ({ value: c.id, label: c.name }));
  const productOptions = products.map(p => ({ value: p.id, label: p.name }));
  const reasonOptions = RETUR_REASONS.map(r => ({ value: r, label: r }));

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
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <PackageX size={22} className="text-rose-500" />
              Retur Barang
            </h1>
            <p className="text-slate-500 text-sm">
              Komplain barang rusak / tidak sesuai dari dapur
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl mb-6 w-fit">
          <button
            onClick={() => setActiveTab("ajukan")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "ajukan"
                ? "bg-white text-rose-600 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <FilePlus size={16} />
            Ajukan Retur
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
              <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {pending.length}
              </span>
            )}
          </button>
        </div>

        {/* ─── TAB: AJUKAN ─── */}
        {activeTab === "ajukan" && (
          <div className="glass-panel rounded-3xl border border-rose-200 bg-white shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center">
                <FilePlus size={18} className="text-rose-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Form Pengajuan Retur</h2>
                <p className="text-xs text-slate-400">
                  Untuk PIC Dapur · Hanya bisa diajukan dari halaman Surat Jalan
                </p>
              </div>
            </div>

            {/* Warning banner */}
            <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6">
              <Timer size={18} className="text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-rose-700">Batas Waktu: 24 Jam</p>
                <p className="text-xs text-rose-600 mt-0.5">
                  Pengajuan retur hanya diterima dalam 24 jam sejak tanggal Surat Jalan.
                  Setelah itu sistem akan otomatis menolak pengajuan.
                </p>
              </div>
            </div>

            {!doId && (
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-700">Belum Ada Surat Jalan Terpilih</p>
                  <p className="text-xs text-amber-600 mt-1">
                    Retur harus dilakukan dari halaman <strong>Surat Jalan</strong>. Klik tombol "Retur" pada
                    Surat Jalan yang status-nya <em>Terkirim</em>.
                  </p>
                  <Link
                    href="/surat-jalan"
                    className="inline-flex items-center gap-1.5 mt-3 bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-amber-600 transition"
                  >
                    Ke Halaman Surat Jalan
                  </Link>
                </div>
              </div>
            )}

            {doId && (
              <>
                <div className="mb-2 text-xs font-bold text-slate-500 bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-xl inline-flex items-center gap-2">
                  <span className="text-indigo-600">Ref Surat Jalan ID:</span>
                  <span className="font-mono text-indigo-800">{doId}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                      Dapur yang Mengajukan *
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
                      Keterangan Umum
                    </label>
                    <input
                      value={returNotes}
                      onChange={(e) => setReturNotes(e.target.value)}
                      placeholder="Penjelasan singkat kondisi barang..."
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                    />
                  </div>
                </div>

                {/* Items */}
                <div className="border border-slate-200 rounded-2xl overflow-hidden mb-5">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
                    <p className="text-xs font-bold text-slate-500 uppercase">Barang yang Diretur</p>
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr className="text-xs text-slate-400 font-bold uppercase border-b border-slate-100">
                        <th className="p-3 text-left">Produk</th>
                        <th className="p-3 w-24 text-center">Qty Retur</th>
                        <th className="p-3 text-left">Alasan</th>
                        <th className="p-3 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="p-2">
                            <SearchableSelect
                              value={item.product_id}
                              onChange={(val) => updateItem(i, "product_id", Number(val))}
                              options={productOptions}
                              placeholder="-- Pilih Produk --"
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
                            <SearchableSelect
                              value={item.reason}
                              onChange={(val) => updateItem(i, "reason", String(val))}
                              options={reasonOptions}
                              placeholder="-- Pilih Alasan --"
                            />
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
                    onClick={() => setItems([...items, { product_id: 0, quantity: 1, reason: "" }])}
                    className="text-rose-600 text-sm font-bold hover:bg-rose-50 px-3 py-2 rounded-lg border border-dashed border-rose-300 transition flex items-center gap-1"
                  >
                    <Plus size={14} /> Tambah Item
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="px-6 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 disabled:bg-slate-300 transition flex items-center gap-2 shadow-md shadow-rose-200"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    Kirim Pengajuan Retur
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ─── TAB: PERSETUJUAN ─── */}
        {activeTab === "persetujuan" && (
          <div className="space-y-4">
            {/* Pending */}
            {pending.length > 0 && (
              <div className="glass-panel rounded-3xl border border-rose-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center">
                    <Clock size={15} className="text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-rose-800">Menunggu Persetujuan Admin Pengadaan</p>
                    <p className="text-xs text-rose-600">{pending.length} retur perlu ditindaklanjuti</p>
                  </div>
                </div>
                <div className="divide-y divide-rose-100">
                  {pending.map((retur) => {
                    const doDate = retur.delivery_orders?.delivery_date;
                    const stillOpen = doDate ? isWithin24h(doDate) : false;
                    return (
                      <div key={retur.id} className="p-5 hover:bg-rose-50/30 transition">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-black text-slate-800">{retur.retur_number}</span>
                              <span className="text-xs text-slate-400">•</span>
                              <span className="text-sm font-bold text-slate-600">{retur.contacts?.name}</span>
                              {retur.delivery_orders && (
                                <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-lg font-mono">
                                  SJ: {retur.delivery_orders.do_number}
                                </span>
                              )}
                              {!stillOpen && (
                                <span className="text-xs bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-lg font-bold">
                                  &gt; 24 jam
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mb-3">
                              Diajukan: {new Date(retur.retur_date).toLocaleString("id-ID")}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {retur.retur_items?.map((item, i) => (
                                <div
                                  key={i}
                                  className="text-xs bg-rose-50 border border-rose-100 text-rose-700 px-3 py-1.5 rounded-xl"
                                >
                                  <span className="font-bold">{item.products?.name || `Produk #${item.product_id}`}</span>
                                  <span className="text-rose-400"> · </span>
                                  {item.quantity} unit
                                  <span className="text-rose-400"> · </span>
                                  <span className="italic">{item.reason}</span>
                                </div>
                              ))}
                            </div>
                            {retur.notes && (
                              <p className="text-xs text-slate-500 mt-2 italic">"{retur.notes}"</p>
                            )}
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => handleAction(retur.id, "approve")}
                              disabled={processingId === retur.id}
                              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-sm disabled:bg-slate-300"
                            >
                              {processingId === retur.id
                                ? <Loader2 size={14} className="animate-spin" />
                                : <CheckCircle size={14} />}
                              Setujui
                            </button>
                            <button
                              onClick={() => handleAction(retur.id, "reject")}
                              disabled={processingId === retur.id}
                              className="flex items-center gap-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-4 py-2 rounded-xl text-sm font-bold transition disabled:opacity-50"
                            >
                              <XCircle size={14} /> Tolak
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* History */}
            <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <p className="font-bold text-slate-700 flex items-center gap-2">
                  <ClipboardList size={16} className="text-slate-400" />
                  Riwayat Retur
                </p>
              </div>
              {loading ? (
                <div className="p-12 flex justify-center">
                  <Loader2 className="animate-spin text-slate-300" size={28} />
                </div>
              ) : processed.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-sm">Belum ada riwayat retur.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {processed.map((retur) => {
                    const cfg = statusConfig[retur.status] || { color: "bg-slate-100 text-slate-600 border-slate-200", icon: null };
                    return (
                      <div key={retur.id} className="p-5 hover:bg-slate-50/60 transition">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="font-bold text-slate-700">{retur.retur_number}</span>
                              <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>
                                {cfg.icon} {retur.status}
                              </span>
                            </div>
                            <p className="text-sm text-slate-500">
                              {retur.contacts?.name}
                              {retur.delivery_orders && ` · SJ: ${retur.delivery_orders.do_number}`}
                            </p>
                          </div>
                          <p className="text-xs text-slate-400">
                            {new Date(retur.retur_date).toLocaleDateString("id-ID", {
                              day: "2-digit", month: "short", year: "numeric"
                            })}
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
                Semua retur sudah ditindaklanjuti.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReturPage() {
  return (
    <Suspense fallback={<div className="p-12 flex justify-center"><Loader2 className="animate-spin" size={28} /></div>}>
      <ReturContent />
    </Suspense>
  );
}
