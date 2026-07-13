"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { ArrowLeft, Plus, Loader2, Truck, ChevronDown, ChevronUp, CheckCircle, Trash2, Save, Package, FileText } from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";

type Contact = { id: number; name: string; address: string; };
type Product = { id: number; name: string; unit: string; cost_price: number; price: number; };
type DOItem = { product_id: number; quantity_ordered: number; unit_price: number; notes: string; };
type DO = { id: number; do_number: string; delivery_date: string; status: string; driver_name: string; contacts: any; delivery_order_items: any[]; };

const statusConfig: Record<string, { color: string; label: string }> = {
  Draft: { color: "bg-slate-100 text-slate-600", label: "Draft" },
  Delivered: { color: "bg-blue-100 text-blue-700", label: "Terkirim" },
  Confirmed: { color: "bg-emerald-100 text-emerald-700", label: "Dikonfirmasi" },
  Cancelled: { color: "bg-rose-100 text-rose-600", label: "Dibatalkan" },
};

export default function DeliveryOrdersPage() {
  const [dos, setDos] = useState<DO[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split("T")[0]);
  const [contactId, setContactId] = useState("");
  const [driverName, setDriverName] = useState("");
  const [doNotes, setDoNotes] = useState("");
  const [items, setItems] = useState<DOItem[]>([{ product_id: 0, quantity_ordered: 1, unit_price: 0, notes: "" }]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [doRes, cRes, pRes] = await Promise.all([
        api.get("/delivery-orders"), api.get("/contacts"), api.get("/products")
      ]);
      setDos(doRes.data); setContacts(cRes.data); setProducts(pRes.data);
    } catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const contactOptions = contacts.map(c => ({ value: c.id, label: c.name }));
  const productOptions = products.map(p => ({ value: p.id, label: p.name }));

  const updateItem = (i: number, field: keyof DOItem, val: any) => {
    const updated = [...items];
    (updated[i] as any)[field] = val;
    if (field === "product_id") {
      const p = products.find(p => p.id === parseInt(val));
      if (p) updated[i].unit_price = p.price || p.cost_price || 0;
    }
    setItems(updated);
  };

  const grandTotal = items.reduce((s, i) => s + i.quantity_ordered * i.unit_price, 0);

  const handleSubmit = async () => {
    if (!contactId) return toast.error("Pilih dapur tujuan");
    if (items.some(i => !i.product_id || i.quantity_ordered <= 0)) return toast.error("Lengkapi semua item");
    setSaving(true);
    try {
      const res = await api.post("/delivery-orders", {
        delivery_date: deliveryDate, contact_id: parseInt(contactId),
        driver_name: driverName, notes: doNotes, items
      });
      toast.success(`Surat Jalan ${res.data.do_number} berhasil dibuat`);
      setShowForm(false);
      setItems([{ product_id: 0, quantity_ordered: 1, unit_price: 0, notes: "" }]);
      setContactId(""); setDriverName(""); setDoNotes("");
      fetchData();
    } catch (e: any) { toast.error(e.response?.data?.detail || "Gagal membuat Surat Jalan"); }
    finally { setSaving(false); }
  };

  const handleDeliver = async (id: number) => {
    try { await api.patch(`/delivery-orders/${id}/deliver`); toast.success("Ditandai sebagai Terkirim"); fetchData(); }
    catch { toast.error("Gagal update status"); }
  };

  const handleConfirm = async (id: number) => {
    if (!confirm("Konfirmasi penerimaan oleh dapur? Stok akan berkurang otomatis dan Invoice akan dibuat.")) return;
    setConfirmingId(id);
    try {
      const res = await api.patch(`/delivery-orders/${id}/confirm`, { item_updates: [] });
      toast.success(`Dikonfirmasi! ${res.data.invoice_number} otomatis dibuat.`);
      fetchData();
    } catch (e: any) { toast.error(e.response?.data?.detail || "Gagal konfirmasi"); }
    finally { setConfirmingId(null); }
  };

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Truck size={22} className="text-orange-500" /> Surat Jalan & Distribusi</h1>
            <p className="text-slate-500 text-sm">Kelola distribusi barang ke 25 Dapur MBG</p>
          </div>
        </div>

        {showForm && (
          <div className="glass-panel rounded-3xl border border-orange-200 bg-orange-50/20 p-6 mb-6 shadow-sm">
            <h2 className="font-bold text-slate-800 mb-5 text-lg">Buat Surat Jalan Baru</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Dapur Tujuan *</label>
                <SearchableSelect
                  value={contactId}
                  onChange={val => setContactId(String(val))}
                  options={contactOptions}
                  placeholder="-- Pilih Dapur --"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tanggal Kirim</label>
                <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Nama Driver</label>
                <input value={driverName} onChange={e => setDriverName(e.target.value)} placeholder="Nama driver..." className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Catatan</label>
                <input value={doNotes} onChange={e => setDoNotes(e.target.value)} placeholder="Opsional" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden mb-4">
              <table className="w-full">
                <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                  <th className="p-3 text-left">Produk</th>
                  <th className="p-3 w-24 text-center">Qty</th>
                  <th className="p-3 w-36 text-right">Harga Jual</th>
                  <th className="p-3 w-36 text-right">Subtotal</th>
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
                      <td className="p-2"><input type="number" min={1} value={item.quantity_ordered} onChange={e => updateItem(i, "quantity_ordered", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none font-bold" /></td>
                      <td className="p-2"><input type="number" min={0} value={item.unit_price} onChange={e => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-right text-sm focus:outline-none font-mono" /></td>
                      <td className="p-2 text-right text-sm font-mono font-bold text-slate-700">Rp {(item.quantity_ordered * item.unit_price).toLocaleString()}</td>
                      <td className="p-2 text-center"><button onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-rose-500 p-1 rounded transition"><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center">
              <button onClick={() => setItems([...items, { product_id: 0, quantity_ordered: 1, unit_price: 0, notes: "" }])} className="text-orange-600 text-sm font-bold hover:bg-orange-50 px-3 py-2 rounded-lg border border-dashed border-orange-300 transition flex items-center gap-1"><Plus size={14} /> Tambah Item</button>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-xs text-slate-500 uppercase font-bold">Total Surat Jalan</p>
                  <p className="text-xl font-black text-slate-800 font-mono">Rp {grandTotal.toLocaleString()}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowForm(false)} className="px-5 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition">Batal</button>
                  <button onClick={handleSubmit} disabled={saving} className="px-5 py-2 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 disabled:bg-slate-300 transition flex items-center gap-2">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Buat Surat Jalan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <p className="text-sm font-medium text-slate-600">{dos.length} Surat Jalan</p>
            {!showForm && <button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow-md"><Plus size={16} /> Buat Surat Jalan</button>}
          </div>

          {loading ? <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-400" size={28} /></div>
          : dos.length === 0 ? <div className="p-12 text-center text-slate-500">Belum ada Surat Jalan.</div>
          : (
            <div className="flex flex-col">
              {Object.entries(
                dos.reduce((acc, do_) => {
                  const name = do_.contacts?.name || "Tanpa Dapur";
                  if (!acc[name]) acc[name] = [];
                  acc[name].push(do_);
                  return acc;
                }, {} as Record<string, typeof dos>)
              ).map(([contactName, groupDos]) => (
                <div key={contactName} className="mb-2">
                  <div className="bg-slate-100/50 px-5 py-3 border-y border-slate-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                    <h3 className="font-bold text-slate-700">{contactName}</h3>
                    <span className="text-xs font-bold text-slate-400 bg-white px-2 py-0.5 rounded-full border border-slate-200">{groupDos.length} SJ</span>
                  </div>
                  <div className="divide-y divide-slate-100">
              {groupDos.map(do_ => {
                const cfg = statusConfig[do_.status] || { color: "bg-slate-100 text-slate-600", label: do_.status };
                return (
                  <div key={do_.id} className="p-5 hover:bg-slate-50/80 transition">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <span className="font-bold text-slate-800 text-lg">{do_.do_number}</span>
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${cfg.color}`}>{cfg.label}</span>
                        </div>
                        <p className="text-sm text-slate-600 font-semibold">{do_.contacts?.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{new Date(do_.delivery_date).toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })} {do_.driver_name ? `• Driver: ${do_.driver_name}` : ""}</p>
                        <p className="text-sm font-bold text-orange-600 mt-1">
                          {do_.delivery_order_items?.length || 0} item • Rp {do_.delivery_order_items?.reduce((s: number, i: any) => s + (i.quantity_ordered * i.unit_price), 0).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                        {do_.status === "Draft" && (
                          <button onClick={() => handleDeliver(do_.id)} className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"><Truck size={13} /> Tandai Terkirim</button>
                        )}
                        {do_.status === "Delivered" && (
                          <>
                            <button onClick={() => handleConfirm(do_.id)} disabled={confirmingId === do_.id} className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:bg-slate-300">
                              {confirmingId === do_.id ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle size={13} />} Konfirmasi Diterima
                            </button>
                            <Link href={`/retur/ajukan?do_id=${do_.id}`} className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition">Retur</Link>
                          </>
                        )}
                        {do_.status === "Confirmed" && (
                          <Link href={`/talangan/ajukan?do_id=${do_.id}`} className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"><Package size={13} /> Talangan</Link>
                        )}
                        <button onClick={() => setExpanded(expanded === do_.id ? null : do_.id)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition">
                          {expanded === do_.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {expanded === do_.id && do_.delivery_order_items?.length > 0 && (
                      <div className="mt-4 border border-slate-100 rounded-2xl overflow-hidden">
                        <table className="w-full text-sm">
                          <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                            <th className="p-3 text-left">Produk</th>
                            <th className="p-3 text-center">Qty Kirim</th>
                            <th className="p-3 text-center">Qty Diterima</th>
                            <th className="p-3 text-right">Harga</th>
                            <th className="p-3 text-right">Subtotal</th>
                          </tr></thead>
                          <tbody className="divide-y divide-slate-100">
                            {do_.delivery_order_items.map((item: any, i: number) => (
                              <tr key={i} className={item.quantity_delivered !== item.quantity_ordered ? "bg-amber-50" : ""}>
                                <td className="p-3 font-medium">{item.products?.name || `ID: ${item.product_id}`}</td>
                                <td className="p-3 text-center">{item.quantity_ordered} {item.products?.unit || ""}</td>
                                <td className="p-3 text-center font-bold">{item.quantity_delivered || item.quantity_ordered} {item.products?.unit || ""}</td>
                                <td className="p-3 text-right font-mono">Rp {Number(item.unit_price).toLocaleString()}</td>
                                <td className="p-3 text-right font-mono font-bold">Rp {(item.quantity_ordered * item.unit_price).toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
              </div>
              </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
