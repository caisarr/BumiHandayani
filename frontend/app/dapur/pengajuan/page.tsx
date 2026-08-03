"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Edit, Trash2, ChevronDown, ChevronUp, Save, Plus } from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";
import { useRole } from "@/lib/useRole";

type Product = { id: number; name: string; unit: string; };
type PRItem = { product_id: number; quantity: number; unit: string; notes: string; };
type PR = { id: number; pr_number: string; request_date: string; notes: string; status: string; purchase_request_items: any[]; };

const statusColor: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-rose-100 text-rose-700",
  "Converted to PO": "bg-blue-100 text-blue-700",
};

export default function DapurPengajuanPage() {
  const router = useRouter();
  const { role, picContactId, picContactName, loading: roleLoading } = useRole();
  const [prs, setPrs] = useState<PR[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  
  // Edit State
  const [editId, setEditId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<PRItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!roleLoading && role !== "pic_dapur") {
      router.replace("/");
    }
  }, [role, roleLoading, router]);

  const fetch = async () => {
    if (!picContactId) return;
    setLoading(true);
    try {
      const [prRes, pRes] = await Promise.all([
        api.get(`/purchase-requests?contact_id=${picContactId}`),
        api.get("/products")
      ]);
      const myPrs: PR[] = prRes.data || [];
      myPrs.sort((a, b) => new Date(b.request_date).getTime() - new Date(a.request_date).getTime());
      setPrs(myPrs); 
      setProducts(pRes.data || []);
    } catch { 
      toast.error("Gagal memuat data pengajuan"); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetch(); }, [picContactId]);

  const productOptions = products.map(p => ({ value: p.id, label: p.name }));

  const startEdit = (pr: PR) => {
    setEditId(pr.id);
    setNotes(pr.notes || "");
    const existingItems = pr.purchase_request_items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      unit: i.unit || "pcs",
      notes: i.notes || ""
    }));
    setItems(existingItems.length > 0 ? existingItems : [{ product_id: 0, quantity: 1, unit: "", notes: "" }]);
  };

  const cancelEdit = () => {
    setEditId(null);
    setItems([]);
  };

  const addItem = () => setItems([...items, { product_id: 0, quantity: 1, unit: "", notes: "" }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: keyof PRItem, val: any) => {
    const updated = [...items];
    (updated[i] as any)[field] = val;
    if (field === "product_id") {
      const p = products.find(p => p.id === parseInt(val));
      if (p) updated[i].unit = p.unit || "pcs";
    }
    setItems(updated);
  };

  const handleUpdate = async () => {
    if (items.some(i => !i.product_id || i.quantity <= 0)) return toast.error("Lengkapi semua item pengajuan");
    setSaving(true);
    try {
      await api.put(`/purchase-requests/${editId}`, { notes, items });
      toast.success("Pengajuan berhasil diperbarui");
      setEditId(null);
      fetch();
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || "Gagal memperbarui"); 
    } finally { 
      setSaving(false); 
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin membatalkan/menghapus pengajuan ini?")) return;
    try {
      await api.delete(`/purchase-requests/${id}`);
      toast.success("Pengajuan berhasil dibatalkan");
      fetch();
    } catch {
      toast.error("Gagal menghapus pengajuan");
    }
  };

  if (roleLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-slate-400" /></div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 mt-2">
          <div className="flex items-center gap-3">
            <Link href="/dapur/dashboard" className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm">
              <ArrowLeft size={18} className="text-slate-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Riwayat Pengajuan Barang</h1>
              <p className="text-slate-500 text-sm">Kelola daftar Purchase Request dari dapur Anda</p>
            </div>
          </div>
          <Link href="/dapur/pos" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition self-start sm:self-auto">
            <Plus size={16} /> Buat Pengajuan
          </Link>
        </div>

        <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden min-h-[500px]">
          {loading ? (
            <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-400" size={28} /></div>
          ) : prs.length === 0 ? (
            <div className="p-12 text-center text-slate-500">Belum ada pengajuan barang.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {prs.map(pr => (
                <div key={pr.id} className="p-5 hover:bg-slate-50 transition">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-slate-800">{pr.pr_number}</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${statusColor[pr.status] || "bg-slate-100 text-slate-600"}`}>{pr.status}</span>
                      </div>
                      <p className="text-sm text-slate-500">{new Date(pr.request_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</p>
                      {pr.notes && <p className="text-sm text-slate-600 mt-1 italic">"{pr.notes}"</p>}
                    </div>
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                      {pr.status === "Pending" && editId !== pr.id && (
                        <>
                          <button onClick={() => startEdit(pr)} className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"><Edit size={13} /> Edit</button>
                          <button onClick={() => handleDelete(pr.id)} className="flex items-center gap-1 text-slate-500 hover:text-rose-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"><Trash2 size={13} /> Batal</button>
                        </>
                      )}
                      {editId !== pr.id && (
                        <button onClick={() => setExpanded(expanded === pr.id ? null : pr.id)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition border border-transparent">
                          {expanded === pr.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tampilan Edit */}
                  {editId === pr.id && (
                    <div className="mt-5 border-t border-slate-200 pt-5">
                      <div className="mb-4">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Catatan Pengajuan</label>
                        <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Tambahkan keterangan..." className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                      </div>
                      <div className="border border-slate-200 rounded-2xl overflow-x-auto mb-4">
                        <table className="w-full min-w-[500px]">
                          <thead><tr className="bg-slate-50 text-xs font-bold text-slate-500 uppercase">
                            <th className="p-3 text-left">Produk</th>
                            <th className="p-3 w-24 text-center">Qty</th>
                            <th className="p-3 w-24 text-center">Satuan</th>
                            <th className="p-3 text-left">Keterangan Tambahan</th>
                            <th className="p-3 w-10"></th>
                          </tr></thead>
                          <tbody className="divide-y divide-slate-100">
                            {items.map((item, i) => (
                              <tr key={i} className="hover:bg-slate-50">
                                <td className="p-2">
                                  <SearchableSelect value={item.product_id} onChange={val => updateItem(i, "product_id", Number(val))} options={productOptions} placeholder="-- Pilih Produk --" />
                                </td>
                                <td className="p-2"><input type="number" min={1} value={item.quantity} onChange={e => updateItem(i, "quantity", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400" /></td>
                                <td className="p-2"><input value={item.unit} onChange={e => updateItem(i, "unit", e.target.value)} placeholder="pcs" className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400" /></td>
                                <td className="p-2"><input value={item.notes} onChange={e => updateItem(i, "notes", e.target.value)} placeholder="Opsional" className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400" /></td>
                                <td className="p-2 text-center"><button onClick={() => removeItem(i)} className="text-slate-300 hover:text-rose-500 p-1 rounded transition"><Trash2 size={15} /></button></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <button onClick={addItem} className="text-indigo-600 text-sm font-bold hover:bg-indigo-50 px-3 py-2 rounded-lg border border-dashed border-indigo-300 transition flex items-center gap-1"><Plus size={14} /> Tambah Item</button>
                        <div className="flex gap-2">
                          <button onClick={cancelEdit} className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition font-bold">Batal</button>
                          <button onClick={handleUpdate} disabled={saving} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 disabled:bg-slate-300 transition flex items-center gap-2">
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan Perubahan
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tampilan Readonly Items */}
                  {expanded === pr.id && editId !== pr.id && pr.purchase_request_items?.length > 0 && (
                    <div className="mt-4 border border-slate-100 rounded-2xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                          <th className="p-3 text-left">Produk</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-center">Satuan</th>
                          <th className="p-3 text-left">Catatan</th>
                        </tr></thead>
                        <tbody className="divide-y divide-slate-100">
                          {pr.purchase_request_items.map((item: any, i: number) => (
                            <tr key={i} className="hover:bg-slate-50">
                              <td className="p-3 font-medium text-slate-700">{item.products?.name || `ID: ${item.product_id}`}</td>
                              <td className="p-3 text-center font-bold">{item.quantity}</td>
                              <td className="p-3 text-center text-slate-500">{item.unit || item.products?.unit || "pcs"}</td>
                              <td className="p-3 text-slate-500">{item.notes || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
