"use client";
import { useState, useEffect, Suspense } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, Loader2, ChevronDown, ChevronUp, Trash2, Save, CheckCircle, Package } from "lucide-react";
import { toast } from "sonner";
import SearchableSelect from "@/components/SearchableSelect";

type Supplier = { id: number; name: string; };
type Product = { id: number; name: string; unit: string; cost_price: number; };
type POItem = { product_id: number; quantity: number; unit_price: number; };
type PO = { id: number; po_number: string; order_date: string; status: string; total_amount: number; suppliers: any; purchase_order_items: any[]; };

const statusColor: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Received: "bg-blue-100 text-blue-700",
  Cancelled: "bg-rose-100 text-rose-700",
};

function POPageContent() {
  const searchParams = useSearchParams();
  const prId = searchParams.get("pr_id");

  const [pos, setPos] = useState<PO[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(!!prId);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const [supplierId, setSupplierId] = useState("");
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0]);
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [poNotes, setPoNotes] = useState("");
  const [items, setItems] = useState<POItem[]>([{ product_id: 0, quantity: 1, unit_price: 0 }]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [poRes, sRes, pRes] = await Promise.all([api.get("/purchase-orders"), api.get("/suppliers"), api.get("/products")]);
      setPos(poRes.data); setSuppliers(sRes.data); setProducts(pRes.data);

      if (prId) {
        const prRes = await api.get("/purchase-requests");
        const pr = prRes.data.find((p: any) => p.id === parseInt(prId));
        if (pr?.purchase_request_items) {
          setItems(pr.purchase_request_items.map((item: any) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: products.find(p => p.id === item.product_id)?.cost_price || 0
          })));
        }
      }
    } catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const supplierOptions = suppliers.map(s => ({ value: s.id, label: s.name }));
  const productOptions = products.map(p => ({ value: p.id, label: p.name }));

  const updateItem = (i: number, field: keyof POItem, val: any) => {
    const updated = [...items];
    (updated[i] as any)[field] = val;
    if (field === "product_id") {
      const p = products.find(p => p.id === parseInt(val));
      if (p) updated[i].unit_price = p.cost_price || 0;
    }
    setItems(updated);
  };

  const grandTotal = items.reduce((sum, i) => sum + (i.quantity * i.unit_price), 0);

  const handleSubmit = async () => {
    if (!supplierId) return toast.error("Pilih supplier terlebih dahulu");
    if (items.some(i => !i.product_id || i.quantity <= 0 || i.unit_price <= 0)) return toast.error("Lengkapi semua item PO");
    setSaving(true);
    try {
      await api.post("/purchase-orders", { pr_id: prId ? parseInt(prId) : null, supplier_id: parseInt(supplierId), order_date: orderDate, estimated_delivery: estimatedDelivery || null, notes: poNotes, items });
      toast.success("Purchase Order berhasil dibuat");
      setShowForm(false);
      fetchData();
    } catch (e: any) { toast.error(e.response?.data?.detail || "Gagal membuat PO"); }
    finally { setSaving(false); }
  };

  const handleApprove = async (id: number) => {
    try { await api.patch(`/purchase-orders/${id}/approve`); toast.success("PO disetujui"); fetchData(); }
    catch { toast.error("Gagal menyetujui PO"); }
  };

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/purchase-requests" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Purchase Order (PO)</h1>
            <p className="text-slate-500 text-sm">{prId ? `Membuat PO dari PR #${prId}` : "Daftar dan pembuatan PO ke supplier"}</p>
          </div>
        </div>

        {showForm && (
          <div className="glass-panel rounded-3xl border border-violet-200 bg-violet-50/20 p-6 mb-6 shadow-sm">
            <h2 className="font-bold text-slate-800 mb-5 text-lg">Buat Purchase Order Baru</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Supplier *</label>
                <SearchableSelect
                  value={supplierId}
                  onChange={val => setSupplierId(String(val))}
                  options={supplierOptions}
                  placeholder="-- Pilih Supplier --"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tanggal PO</label>
                <input type="date" value={orderDate} onChange={e => setOrderDate(e.target.value)} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Estimasi Tiba</label>
                <input type="date" value={estimatedDelivery} onChange={e => setEstimatedDelivery(e.target.value)} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden mb-4">
              <table className="w-full">
                <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                  <th className="p-3 text-left">Produk</th>
                  <th className="p-3 w-28 text-center">Qty</th>
                  <th className="p-3 w-36 text-right">Harga Satuan</th>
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
                      <td className="p-2"><input type="number" min={1} value={item.quantity} onChange={e => updateItem(i, "quantity", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-center text-sm focus:outline-none" /></td>
                      <td className="p-2"><input type="number" min={0} value={item.unit_price} onChange={e => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-right text-sm focus:outline-none" /></td>
                      <td className="p-2 text-right text-sm font-mono font-bold text-slate-700">Rp {(item.quantity * item.unit_price).toLocaleString()}</td>
                      <td className="p-2 text-center"><button onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-rose-500 p-1 rounded transition"><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center">
              <button onClick={() => setItems([...items, { product_id: 0, quantity: 1, unit_price: 0 }])} className="text-violet-600 text-sm font-bold hover:bg-violet-50 px-3 py-2 rounded-lg border border-dashed border-violet-300 transition flex items-center gap-1"><Plus size={14} /> Tambah Item</button>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-xs text-slate-500 uppercase font-bold">Total PO</p>
                  <p className="text-xl font-black text-slate-800 font-mono">Rp {grandTotal.toLocaleString()}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowForm(false)} className="px-5 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition">Batal</button>
                  <button onClick={handleSubmit} disabled={saving} className="px-5 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 disabled:bg-slate-300 transition flex items-center gap-2">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Buat PO
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <p className="text-sm font-medium text-slate-600">{pos.length} Purchase Order</p>
            {!showForm && <button onClick={() => setShowForm(true)} className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow-md"><Plus size={16} /> Buat PO Baru</button>}
          </div>

          {loading ? <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-400" size={28} /></div>
          : pos.length === 0 ? <div className="p-12 text-center text-slate-500">Belum ada Purchase Order.</div>
          : (
            <div className="divide-y divide-slate-100">
              {pos.map(po => (
                <div key={po.id} className="p-5 hover:bg-slate-50 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-slate-800">{po.po_number}</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${statusColor[po.status] || "bg-slate-100 text-slate-600"}`}>{po.status}</span>
                      </div>
                      <p className="text-sm text-slate-500">{po.suppliers?.name || "No Supplier"} • {new Date(po.order_date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}</p>
                      <p className="text-sm font-bold text-violet-700 mt-1">Rp {po.total_amount?.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {po.status === "Pending" && <button onClick={() => handleApprove(po.id)} className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"><CheckCircle size={13} /> Setujui</button>}
                      {po.status === "Approved" && <Link href={`/goods-receipt/create?po_id=${po.id}`} className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"><Package size={13} /> Input Penerimaan</Link>}
                      <button onClick={() => setExpanded(expanded === po.id ? null : po.id)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition">
                        {expanded === po.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {expanded === po.id && po.purchase_order_items?.length > 0 && (
                    <div className="mt-4 border border-slate-100 rounded-2xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                          <th className="p-3 text-left">Produk</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-right">Harga Satuan</th>
                          <th className="p-3 text-right">Subtotal</th>
                        </tr></thead>
                        <tbody className="divide-y divide-slate-100">
                          {po.purchase_order_items.map((item: any, i: number) => (
                            <tr key={i}><td className="p-3 font-medium">{item.products?.name || `ID: ${item.product_id}`}</td><td className="p-3 text-center">{item.quantity} {item.products?.unit || ""}</td><td className="p-3 text-right font-mono">Rp {Number(item.unit_price).toLocaleString()}</td><td className="p-3 text-right font-mono font-bold">Rp {(item.quantity * item.unit_price).toLocaleString()}</td></tr>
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

export default function PurchaseOrdersPage() {
  return <Suspense fallback={<div className="p-12 flex justify-center"><Loader2 className="animate-spin" size={28} /></div>}><POPageContent /></Suspense>;
}
