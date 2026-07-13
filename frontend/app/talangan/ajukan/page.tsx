"use client";
import { useState, useEffect, Suspense } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, Loader2, Save, Trash2, FilePlus } from "lucide-react";
import { toast } from "sonner";
import RoleGuard from "@/components/RoleGuard";
import { useRole } from "@/lib/useRole";
import SearchableSelect from "@/components/SearchableSelect";

type Contact = { id: number; name: string; };
type Item = { description: string; quantity: number; unit_price: number; };

function AjukanTalanganContent() {
  const searchParams = useSearchParams();
  const doId = searchParams.get("do_id");
  const { picContactId, hasRole } = useRole();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactId, setContactId] = useState("");
  const [dos, setDos] = useState<any[]>([]);
  const [selectedDoId, setSelectedDoId] = useState(doId || "");
  const [talDate, setTalDate] = useState(new Date().toISOString().split("T")[0]);
  const [talNotes, setTalNotes] = useState("");
  const [items, setItems] = useState<Item[]>([{ description: "", quantity: 1, unit_price: 0 }]);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get("/contacts"),
      api.get("/delivery-orders")
    ]).then(([resContacts, resDos]) => {
      setContacts(resContacts.data);
      setDos(resDos.data);
      if (picContactId) setContactId(String(picContactId));
    }).catch(() => toast.error("Gagal memuat data"));
  }, [picContactId]);

  const contactOptions = contacts.map(c => ({ value: c.id, label: c.name }));
  const doOptions = dos
    .filter((d: any) => d.contact_id === parseInt(contactId) && d.status === "Confirmed")
    .map((d: any) => ({ value: d.id, label: `${d.do_number} - ${new Date(d.delivery_date).toLocaleDateString("id-ID")}` }));

  const updateItem = (i: number, field: keyof Item, val: any) => {
    const updated = [...items]; (updated[i] as any)[field] = val; setItems(updated);
  };
  const total = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);

  const handleSubmit = async () => {
    if (!contactId) return toast.error("Pilih dapur terlebih dahulu");
    if (!selectedDoId) return toast.error("Pilih Surat Jalan terlebih dahulu agar tagihan bisa digabung");
    if (items.some(i => !i.description.trim())) return toast.error("Isi deskripsi setiap barang");
    setSaving(true);
    try {
      await api.post("/talangan", {
        contact_id: parseInt(contactId),
        do_id: parseInt(selectedDoId),
        talangan_date: talDate,
        notes: talNotes,
        items,
      });
      toast.success("Talangan berhasil diajukan — menunggu persetujuan Bendahara");
      setDone(true);
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal mengajukan talangan");
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-lg mx-auto mt-16 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <FilePlus size={28} className="text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Pengajuan Terkirim!</h2>
        <p className="text-slate-500 text-sm mb-6">Talangan menunggu persetujuan Bendahara. Pastikan nota fisik sudah diserahkan.</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => { setDone(false); setItems([{ description: "", quantity: 1, unit_price: 0 }]); }} className="px-5 py-2.5 rounded-xl bg-amber-500 text-white font-bold text-sm hover:bg-amber-600 transition">Ajukan Lagi</button>
          <Link href="/" className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition">Kembali ke Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ajukan Talangan</h1>
          <p className="text-slate-500 text-sm">Pembelian eksternal yang akan ditagihkan ke koperasi</p>
        </div>
      </div>

      <div className="glass-panel rounded-3xl border border-amber-200 bg-white shadow-sm p-6 md:p-8">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-sm text-amber-700">
          <strong>Catatan:</strong> Setelah pengajuan dikirim, harap serahkan nota/bukti fisik kepada Bendahara untuk proses persetujuan.
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Nama Dapur *</label>
            <SearchableSelect
              value={contactId}
              onChange={val => {
                setContactId(String(val));
                setSelectedDoId("");
              }}
              options={contactOptions}
              placeholder="-- Pilih Dapur --"
              className={!!picContactId ? "opacity-60 pointer-events-none" : ""}
            />
            {picContactId && <p className="text-xs text-slate-400 mt-1">Dapur otomatis sesuai akun</p>}
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Gabung Tagihan Ke Surat Jalan *</label>
            <SearchableSelect
              value={selectedDoId}
              onChange={val => setSelectedDoId(String(val))}
              options={doOptions}
              placeholder={contactId ? "-- Pilih Surat Jalan --" : "Pilih Dapur dulu"}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tanggal Beli</label>
            <input type="date" value={talDate} onChange={e => setTalDate(e.target.value)} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Keterangan</label>
            <input value={talNotes} onChange={e => setTalNotes(e.target.value)} placeholder="Keperluan, lokasi beli, dll." className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
        </div>

        <div className="border border-slate-200 rounded-2xl overflow-hidden mb-5">
          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase">Daftar Barang yang Dibeli</p>
          </div>
          <table className="w-full">
            <thead><tr className="text-xs text-slate-400 font-bold uppercase border-b border-slate-100">
              <th className="p-3 text-left">Deskripsi Barang</th>
              <th className="p-3 w-20 text-center">Qty</th>
              <th className="p-3 w-36 text-right">Harga Satuan</th>
              <th className="p-3 w-32 text-right">Subtotal</th>
              <th className="p-3 w-10"></th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="p-2"><input value={item.description} onChange={e => updateItem(i, "description", e.target.value)} placeholder="Nama barang..." className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:border-amber-400" /></td>
                  <td className="p-2"><input type="number" min={1} value={item.quantity} onChange={e => updateItem(i, "quantity", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none font-bold" /></td>
                  <td className="p-2"><input type="number" min={0} value={item.unit_price} onChange={e => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-right text-sm focus:outline-none font-mono" /></td>
                  <td className="p-3 text-right text-sm font-mono font-bold">Rp {(item.quantity * item.unit_price).toLocaleString()}</td>
                  <td className="p-2 text-center"><button onClick={() => setItems(items.filter((_, idx) => idx !== i))} disabled={items.length === 1} className="text-slate-300 hover:text-rose-500 p-1 rounded transition disabled:opacity-30"><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center">
          <button onClick={() => setItems([...items, { description: "", quantity: 1, unit_price: 0 }])} className="text-amber-600 text-sm font-bold hover:bg-amber-50 px-3 py-2 rounded-lg border border-dashed border-amber-300 transition flex items-center gap-1"><Plus size={14} /> Tambah Barang</button>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-slate-400 uppercase font-bold">Total</p>
              <p className="text-2xl font-black text-amber-600 font-mono">Rp {total.toLocaleString()}</p>
            </div>
            <button onClick={handleSubmit} disabled={saving} className="px-6 py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 disabled:bg-slate-300 transition flex items-center gap-2 shadow-md shadow-amber-200">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Kirim Pengajuan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AjukanTalanganPage() {
  return (
    <RoleGuard allowedRoles={["superadmin", "pic_dapur", "admin_pusat"]}>
      <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
        <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>}>
          <AjukanTalanganContent />
        </Suspense>
      </div>
    </RoleGuard>
  );
}
