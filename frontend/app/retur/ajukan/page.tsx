"use client";
import { useState, useEffect, Suspense } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, Loader2, Save, Trash2, Timer, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import RoleGuard from "@/components/RoleGuard";
import { useRole } from "@/lib/useRole";
import SearchableSelect from "@/components/SearchableSelect";

type Product = { id: number; name: string; };
type Contact = { id: number; name: string; };
type ReturItem = { product_id: number; quantity: number; reason: string; };

const RETUR_REASONS = [
  "Barang rusak / cacat",
  "Tidak sesuai pesanan",
  "Kualitas di bawah standar",
  "Sudah melewati batas expired",
  "Jumlah kurang dari yang dikirim",
  "Lainnya",
];

function AjukanReturContent() {
  const searchParams = useSearchParams();
  const doId = searchParams.get("do_id");
  const { picContactId } = useRole();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [contactId, setContactId] = useState("");
  const [returNotes, setReturNotes] = useState("");
  const [items, setItems] = useState<ReturItem[]>([{ product_id: 0, quantity: 1, reason: "" }]);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/contacts"), api.get("/products")]).then(([cRes, pRes]) => {
      setContacts(cRes.data);
      setProducts(pRes.data);
      if (picContactId) setContactId(String(picContactId));
    }).catch(() => toast.error("Gagal memuat data"));
  }, [picContactId]);

  const contactOptions = contacts.map(c => ({ value: c.id, label: c.name }));
  const productOptions = products.map(p => ({ value: p.id, label: p.name }));
  const reasonOptions = RETUR_REASONS.map(r => ({ value: r, label: r }));

  const updateItem = (i: number, field: keyof ReturItem, val: any) => {
    const updated = [...items]; (updated[i] as any)[field] = val; setItems(updated);
  };

  const handleSubmit = async () => {
    if (!doId) return toast.error("Retur harus dibuka dari halaman Surat Jalan");
    if (!contactId) return toast.error("Pilih dapur yang mengajukan retur");
    if (items.some(i => !i.product_id || i.quantity <= 0)) return toast.error("Lengkapi produk dan qty");
    if (items.some(i => !i.reason)) return toast.error("Pilih alasan untuk setiap item");
    setSaving(true);
    try {
      await api.post("/retur", { do_id: parseInt(doId), contact_id: parseInt(contactId), notes: returNotes, items });
      toast.success("Retur diajukan — menunggu persetujuan Admin Pengadaan");
      setDone(true);
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal mengajukan retur");
    } finally { setSaving(false); }
  };

  if (!doId) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="glass-panel rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <AlertTriangle size={40} className="text-amber-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-800 mb-2">Tidak Ada Surat Jalan Terpilih</h2>
          <p className="text-sm text-slate-500 mb-6">Pengajuan retur harus dilakukan melalui tombol "Retur" pada Surat Jalan yang berstatus <strong>Terkirim</strong>.</p>
          <Link href="/surat-jalan" className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition">
            Buka Surat Jalan
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-lg mx-auto mt-16 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <Save size={28} className="text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Retur Terkirim!</h2>
        <p className="text-slate-500 text-sm mb-6">Pengajuan retur menunggu persetujuan Admin Pengadaan.</p>
        <Link href="/surat-jalan" className="px-5 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition inline-block">
          Kembali ke Surat Jalan
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/surat-jalan" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ajukan Retur Barang</h1>
          <p className="text-slate-500 text-sm">Ref Surat Jalan ID: <span className="font-mono font-bold text-slate-700">{doId}</span></p>
        </div>
      </div>

      <div className="glass-panel rounded-3xl border border-rose-200 bg-white shadow-sm p-6 md:p-8">
        <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6">
          <Timer size={18} className="text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-rose-700">Batas Waktu: 24 Jam</p>
            <p className="text-xs text-rose-600 mt-0.5">Pengajuan retur hanya diterima dalam 24 jam sejak tanggal Surat Jalan diterbitkan.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Dapur yang Mengajukan *</label>
            <SearchableSelect
              value={contactId}
              onChange={val => setContactId(String(val))}
              options={contactOptions}
              placeholder="-- Pilih Dapur --"
              className={!!picContactId ? "opacity-60 pointer-events-none" : ""}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Keterangan Umum</label>
            <input value={returNotes} onChange={e => setReturNotes(e.target.value)} placeholder="Kondisi barang secara umum..." className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400" />
          </div>
        </div>

        <div className="border border-slate-200 rounded-2xl overflow-hidden mb-5">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase">Barang yang Diretur</p>
          </div>
          <table className="w-full">
            <thead><tr className="text-xs text-slate-400 font-bold uppercase border-b border-slate-100">
              <th className="p-3 text-left">Produk</th>
              <th className="p-3 w-20 text-center">Qty</th>
              <th className="p-3 text-left">Alasan</th>
              <th className="p-3 w-10"></th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="p-2">
                    <SearchableSelect
                      value={item.product_id}
                      onChange={val => updateItem(i, "product_id", Number(val))}
                      options={productOptions}
                      placeholder="-- Pilih Produk --"
                    />
                  </td>
                  <td className="p-2"><input type="number" min={1} value={item.quantity} onChange={e => updateItem(i, "quantity", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none font-bold" /></td>
                  <td className="p-2">
                    <SearchableSelect
                      value={item.reason}
                      onChange={val => updateItem(i, "reason", String(val))}
                      options={reasonOptions}
                      placeholder="-- Pilih Alasan --"
                    />
                  </td>
                  <td className="p-2 text-center"><button onClick={() => setItems(items.filter((_, idx) => idx !== i))} disabled={items.length === 1} className="text-slate-300 hover:text-rose-500 p-1 rounded transition disabled:opacity-30"><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center">
          <button onClick={() => setItems([...items, { product_id: 0, quantity: 1, reason: "" }])} className="text-rose-600 text-sm font-bold hover:bg-rose-50 px-3 py-2 rounded-lg border border-dashed border-rose-300 transition flex items-center gap-1"><Plus size={14} /> Tambah Item</button>
          <button onClick={handleSubmit} disabled={saving} className="px-6 py-3 rounded-xl bg-rose-500 text-white font-bold hover:bg-rose-600 disabled:bg-slate-300 transition flex items-center gap-2 shadow-md shadow-rose-200">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Kirim Pengajuan Retur
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AjukanReturPage() {
  return (
    <RoleGuard allowedRoles={["superadmin", "pic_dapur", "admin_pusat"]}>
      <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
        <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>}>
          <AjukanReturContent />
        </Suspense>
      </div>
    </RoleGuard>
  );
}
