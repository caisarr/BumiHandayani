"use client";
import { useState, useEffect, Suspense } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Save, CheckCircle, Package, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

type GRItem = { product_id: number; product_name: string; po_quantity: number; received_quantity: number; unit_price: number; expired_date: string; notes: string; };
type GR = { id: number; gr_number: string; receipt_date: string; status: string; purchase_orders: any; goods_receipt_items: any[]; };

const statusColor: Record<string, string> = {
  Draft: "bg-slate-100 text-slate-600",
  Confirmed: "bg-emerald-100 text-emerald-700",
};

function GoodsReceiptContent() {
  const searchParams = useSearchParams();
  const poId = searchParams.get("po_id");

  const [grs, setGrs] = useState<GR[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(!!poId);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState<number | null>(null);
  const [grDate, setGrDate] = useState(new Date().toISOString().split("T")[0]);
  const [receivedBy, setReceivedBy] = useState("");
  const [grNotes, setGrNotes] = useState("");
  const [items, setItems] = useState<GRItem[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);

  const fetchGRs = async () => {
    setLoading(true);
    try { const res = await api.get("/goods-receipts"); setGrs(res.data); }
    catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  const loadPOItems = async (id: string) => {
    try {
      const res = await api.get("/purchase-orders");
      const po = res.data.find((p: any) => p.id === parseInt(id));
      if (po?.purchase_order_items) {
        setItems(po.purchase_order_items.map((item: any) => ({
          product_id: item.product_id,
          product_name: item.products?.name || `Produk ID: ${item.product_id}`,
          po_quantity: item.quantity,
          received_quantity: item.quantity,
          unit_price: item.unit_price,
          expired_date: "",
          notes: ""
        })));
      }
    } catch { toast.error("Gagal memuat item PO"); }
  };

  useEffect(() => { fetchGRs(); if (poId) loadPOItems(poId); }, []);

  const updateItem = (i: number, field: keyof GRItem, val: any) => {
    const updated = [...items]; (updated[i] as any)[field] = val; setItems(updated);
  };

  const handleSubmit = async () => {
    if (items.some(i => i.received_quantity < 0)) return toast.error("Qty diterima tidak boleh negatif");
    setSaving(true);
    try {
      await api.post("/goods-receipts", {
        po_id: poId ? parseInt(poId) : null,
        receipt_date: grDate,
        received_by: receivedBy,
        notes: grNotes,
        items: items.map(i => ({
          product_id: i.product_id,
          po_quantity: i.po_quantity,
          received_quantity: i.received_quantity,
          unit_price: i.unit_price,
          expired_date: i.expired_date || null,
          notes: i.notes
        }))
      });
      toast.success("Penerimaan Barang berhasil disimpan (masih Draft)");
      setShowForm(false); fetchGRs();
    } catch (e: any) { toast.error(e.response?.data?.detail || "Gagal menyimpan"); }
    finally { setSaving(false); }
  };

  const handleConfirm = async (id: number) => {
    if (!confirm("Konfirmasi penerimaan ini? Stok akan otomatis diperbarui dan tidak bisa dibatalkan.")) return;
    setConfirming(id);
    try {
      await api.patch(`/goods-receipts/${id}/confirm`);
      toast.success("Penerimaan dikonfirmasi! Stok berhasil diperbarui.");
      fetchGRs();
    } catch (e: any) { toast.error(e.response?.data?.detail || "Gagal konfirmasi"); }
    finally { setConfirming(null); }
  };

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/purchase-orders" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Package size={22} className="text-teal-600" /> Penerimaan Barang</h1>
            <p className="text-slate-500 text-sm">Verifikasi qty & kualitas barang yang datang dari supplier</p>
          </div>
        </div>

        {showForm && (
          <div className="glass-panel rounded-3xl border border-teal-200 bg-teal-50/20 p-6 mb-6 shadow-sm">
            <h2 className="font-bold text-slate-800 mb-5 text-lg">Input Penerimaan Barang {poId ? `(dari PO #${poId})` : ""}</h2>
            
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">Setelah <strong>Konfirmasi</strong> dilakukan, stok produk akan otomatis bertambah dan tidak bisa diubah. Pastikan data sudah benar sebelum konfirmasi.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tanggal Terima</label>
                <input type="date" value={grDate} onChange={e => setGrDate(e.target.value)} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Diterima Oleh</label>
                <input value={receivedBy} onChange={e => setReceivedBy(e.target.value)} placeholder="Nama penerima..." className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Catatan</label>
                <input value={grNotes} onChange={e => setGrNotes(e.target.value)} placeholder="Opsional" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden mb-5">
              <table className="w-full">
                <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                  <th className="p-3 text-left">Produk</th>
                  <th className="p-3 w-24 text-center">Qty PO</th>
                  <th className="p-3 w-28 text-center">Qty Terima</th>
                  <th className="p-3 w-32 text-right">Harga Satuan</th>
                  <th className="p-3 w-36 text-center">Tanggal Expired</th>
                  <th className="p-3 text-left">Catatan</th>
                </tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {items.length === 0 ? (
                    <tr><td colSpan={6} className="p-6 text-center text-slate-400 text-sm">Tidak ada item. Buat PO terlebih dahulu atau tambah manual.</td></tr>
                  ) : items.map((item, i) => {
                    const isDiff = item.received_quantity !== item.po_quantity;
                    return (
                      <tr key={i} className={`${isDiff ? "bg-amber-50" : "hover:bg-slate-50"} transition`}>
                        <td className="p-3 font-medium text-sm text-slate-800">{item.product_name}</td>
                        <td className="p-3 text-center text-sm text-slate-500">{item.po_quantity}</td>
                        <td className="p-3">
                          <input type="number" min={0} value={item.received_quantity} onChange={e => updateItem(i, "received_quantity", parseFloat(e.target.value) || 0)}
                            className={`w-full border rounded-lg p-2 text-center text-sm focus:outline-none font-bold ${isDiff ? "border-amber-400 bg-amber-50 text-amber-700" : "border-slate-200"}`} />
                        </td>
                        <td className="p-3"><input type="number" min={0} value={item.unit_price} onChange={e => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)} className="w-full border border-slate-200 rounded-lg p-2 text-right text-sm focus:outline-none font-mono" /></td>
                        <td className="p-3"><input type="date" value={item.expired_date} onChange={e => updateItem(i, "expired_date", e.target.value)} className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none" /></td>
                        <td className="p-3"><input value={item.notes} onChange={e => updateItem(i, "notes", e.target.value)} placeholder={isDiff ? "Jelaskan selisih..." : "Opsional"} className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none" /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-5 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition">Batal</button>
              <button onClick={handleSubmit} disabled={saving} className="px-5 py-2 rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 disabled:bg-slate-300 transition flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan Draft
              </button>
            </div>
          </div>
        )}

        <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <p className="text-sm font-medium text-slate-600">{grs.length} Penerimaan Barang</p>
            {!showForm && <button onClick={() => { setItems([]); setShowForm(true); }} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow-md"><Package size={16} /> Input Penerimaan</button>}
          </div>

          {loading ? <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-400" size={28} /></div>
          : grs.length === 0 ? <div className="p-12 text-center text-slate-500">Belum ada data penerimaan barang.</div>
          : (
            <div className="divide-y divide-slate-100">
              {grs.map(gr => (
                <div key={gr.id} className="p-5 hover:bg-slate-50 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-slate-800">{gr.gr_number}</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${statusColor[gr.status] || "bg-slate-100 text-slate-600"}`}>{gr.status}</span>
                      </div>
                      <p className="text-sm text-slate-500">{gr.purchase_orders?.po_number ? `Dari PO: ${gr.purchase_orders.po_number} • ` : ""}{new Date(gr.receipt_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</p>
                      <p className="text-sm text-slate-500">{gr.goods_receipt_items?.length || 0} jenis barang diterima</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {gr.status === "Draft" && (
                        <button onClick={() => handleConfirm(gr.id)} disabled={confirming === gr.id}
                          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:bg-slate-300">
                          {confirming === gr.id ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle size={13} />} Konfirmasi & Update Stok
                        </button>
                      )}
                      <button onClick={() => setExpanded(expanded === gr.id ? null : gr.id)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition text-xs">Detail</button>
                    </div>
                  </div>

                  {expanded === gr.id && gr.goods_receipt_items?.length > 0 && (
                    <div className="mt-4 border border-slate-100 rounded-2xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead><tr className="bg-slate-50 text-xs text-slate-500 font-bold uppercase">
                          <th className="p-3 text-left">Produk</th>
                          <th className="p-3 text-center">Qty Diterima</th>
                          <th className="p-3 text-right">Harga</th>
                          <th className="p-3 text-center">Expired</th>
                          <th className="p-3 text-left">Catatan</th>
                        </tr></thead>
                        <tbody className="divide-y divide-slate-100">
                          {gr.goods_receipt_items.map((item: any, i: number) => (
                            <tr key={i}><td className="p-3 font-medium">{item.products?.name || `ID: ${item.product_id}`}</td><td className="p-3 text-center font-bold">{item.received_quantity}</td><td className="p-3 text-right font-mono">Rp {Number(item.unit_price).toLocaleString()}</td><td className="p-3 text-center text-slate-500">{item.expired_date || "-"}</td><td className="p-3 text-slate-500">{item.notes || "-"}</td></tr>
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

export default function GoodsReceiptPage() {
  return <Suspense fallback={<div className="p-12 flex justify-center"><Loader2 className="animate-spin" size={28} /></div>}><GoodsReceiptContent /></Suspense>;
}
