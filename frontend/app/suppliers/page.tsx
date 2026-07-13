"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { ArrowLeft, Plus, Pencil, Trash2, Loader2, Store, X, Save } from "lucide-react";
import { toast } from "sonner";

type Supplier = { id: number; name: string; contact_person: string; phone: string; address: string; };

const emptyForm = { name: "", contact_person: "", phone: "", address: "" };

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetch = async () => {
    setLoading(true);
    try { const r = await api.get("/suppliers"); setSuppliers(r.data); }
    catch { toast.error("Gagal memuat data supplier"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (s: Supplier) => { setEditId(s.id); setForm({ name: s.name, contact_person: s.contact_person || "", phone: s.phone || "", address: s.address || "" }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error("Nama supplier wajib diisi");
    setSaving(true);
    try {
      if (editId) { await api.put(`/suppliers/${editId}`, form); toast.success("Supplier diperbarui"); }
      else { await api.post("/suppliers", form); toast.success("Supplier ditambahkan"); }
      setShowModal(false); fetch();
    } catch { toast.error("Gagal menyimpan"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus supplier ini?")) return;
    try { await api.delete(`/suppliers/${id}`); toast.success("Supplier dihapus"); fetch(); }
    catch { toast.error("Gagal menghapus"); }
  };

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Store size={22} className="text-blue-600" /> Master Supplier</h1>
            <p className="text-slate-500 text-sm">Daftar supplier barang koperasi</p>
          </div>
        </div>

        <div className="glass-panel rounded-3xl border border-slate-200 overflow-hidden bg-white shadow-sm">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <p className="text-sm text-slate-500 font-medium">{suppliers.length} supplier aktif</p>
            <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow-md shadow-blue-100">
              <Plus size={16} /> Tambah Supplier
            </button>
          </div>
          {loading ? (
            <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-400" size={28} /></div>
          ) : suppliers.length === 0 ? (
            <div className="p-12 text-center text-slate-500">Belum ada supplier. Tambahkan supplier pertama Anda.</div>
          ) : (
            <table className="w-full">
              <thead><tr className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 bg-slate-50/30">
                <th className="p-4 text-left">Nama Supplier</th>
                <th className="p-4 text-left">Contact Person</th>
                <th className="p-4 text-left">No. Telepon</th>
                <th className="p-4 text-left">Alamat</th>
                <th className="p-4"></th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-bold text-slate-800">{s.name}</td>
                    <td className="p-4 text-slate-600 text-sm">{s.contact_person || "-"}</td>
                    <td className="p-4 text-slate-600 text-sm">{s.phone || "-"}</td>
                    <td className="p-4 text-slate-500 text-sm">{s.address || "-"}</td>
                    <td className="p-4 flex gap-2 justify-end">
                      <button onClick={() => openEdit(s)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(s.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-slate-800">{editId ? "Edit Supplier" : "Tambah Supplier"}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              {[["Nama Supplier *", "name", "text"], ["Contact Person", "contact_person", "text"], ["No. Telepon", "phone", "tel"], ["Alamat", "address", "text"]].map(([label, key, type]) => (
                <div key={key}>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">{label}</label>
                  <input type={type} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition">Batal</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 disabled:bg-slate-300 transition flex items-center justify-center gap-2">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
