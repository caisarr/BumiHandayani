"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { Package, CheckCircle, AlertTriangle, Loader2, Search, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useRole } from "@/lib/useRole";

export default function DapurPenerimaanPage() {
  const { role } = useRole();
  const contactId = typeof window !== "undefined" ? sessionStorage.getItem("koperasi_contact_id") : null;
  const contactName = typeof window !== "undefined" ? sessionStorage.getItem("koperasi_contact_name") : null;

  const [dos, setDos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmingDO, setConfirmingDO] = useState<any | null>(null);
  const [receivedItems, setReceivedItems] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  const fetchDOs = async () => {
    if (!contactId) return;
    setLoading(true);
    try {
      const res = await api.get("/delivery-orders");
      // Filter DO by contact_id and sort Draft/Sent first
      const dapurDOs = res.data.filter((d: any) => d.contact_id === parseInt(contactId));
      dapurDOs.sort((a: any, b: any) => {
        if (a.status_penerimaan === "Pending" && b.status_penerimaan !== "Pending") return -1;
        if (a.status_penerimaan !== "Pending" && b.status_penerimaan === "Pending") return 1;
        return 0;
      });
      setDos(dapurDOs);
    } catch {
      toast.error("Gagal memuat surat jalan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDOs();
  }, [contactId]);

  const handleOpenConfirm = (doData: any) => {
    setConfirmingDO(doData);
    // Initialize received_quantity with quantity_ordered as default
    setReceivedItems(doData.delivery_order_items.map((i: any) => ({
      id: i.id,
      product_id: i.product_id,
      product_name: i.products?.name,
      quantity_ordered: i.quantity_ordered,
      received_quantity: i.quantity_ordered,
      notes: ""
    })));
  };

  const updateItem = (index: number, field: string, value: any) => {
    const updated = [...receivedItems];
    updated[index][field] = value;
    setReceivedItems(updated);
  };

  const handleConfirmDO = async () => {
    if (receivedItems.some(i => i.received_quantity < 0)) {
      return toast.error("Kuantitas tidak boleh negatif");
    }

    setSaving(true);
    try {
      await api.patch(`/delivery-orders/${confirmingDO.id}/confirm`, {
        item_updates: receivedItems.map(i => ({
          id: i.id,
          product_id: i.product_id,
          received_quantity: i.received_quantity,
          notes: i.notes
        }))
      });
      toast.success("Penerimaan barang berhasil dikonfirmasi");
      setConfirmingDO(null);
      fetchDOs();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal mengonfirmasi penerimaan");
    } finally {
      setSaving(false);
    }
  };

  const filteredDOs = dos.filter(d => 
    d.do_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Package size={24} className="text-teal-600" /> Penerimaan Barang
          </h1>
          <p className="text-slate-500 text-sm mt-1">Konfirmasi barang yang dikirim oleh Koperasi ke {contactName}</p>
        </div>

        {confirmingDO ? (
          <div className="glass-panel rounded-3xl border border-teal-200 bg-teal-50/20 p-6 shadow-lg mb-6">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Surat Jalan {confirmingDO.do_number}</h2>
            <p className="text-sm text-slate-600 mb-6">Dikirim pada: {new Date(confirmingDO.delivery_date).toLocaleDateString("id-ID")}</p>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">Silakan cek qty fisik yang Anda terima. Jika berbeda dengan qty yang dikirim, mohon sesuaikan angkanya dan tambahkan catatan.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-6 shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase text-xs font-bold border-b border-slate-200">
                    <th className="p-4 text-left">Produk</th>
                    <th className="p-4 text-center">Dikirim</th>
                    <th className="p-4 text-center">Diterima (Aktual)</th>
                    <th className="p-4 text-left">Catatan (Jika Selisih)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {receivedItems.map((item, idx) => {
                    const isDiff = item.received_quantity !== item.quantity_ordered;
                    return (
                      <tr key={item.id} className={`${isDiff ? "bg-amber-50/50" : "hover:bg-slate-50"} transition-colors`}>
                        <td className="p-4 font-semibold text-slate-800">{item.product_name}</td>
                        <td className="p-4 text-center text-slate-500 font-bold">{item.quantity_ordered}</td>
                        <td className="p-4 w-32">
                          <input 
                            type="number" 
                            min={0}
                            value={item.received_quantity}
                            onChange={(e) => updateItem(idx, "received_quantity", parseFloat(e.target.value) || 0)}
                            className={`w-full text-center p-2 rounded-lg border font-bold focus:outline-none focus:ring-2 ${isDiff ? "border-amber-400 bg-amber-50 text-amber-700 focus:ring-amber-400" : "border-slate-200 focus:ring-teal-400"}`}
                          />
                        </td>
                        <td className="p-4">
                          <input 
                            type="text"
                            placeholder={isDiff ? "Wajib diisi jika selisih" : "Opsional"}
                            value={item.notes}
                            onChange={(e) => updateItem(idx, "notes", e.target.value)}
                            className={`w-full p-2 rounded-lg border focus:outline-none focus:ring-2 ${isDiff && !item.notes ? "border-rose-300 bg-rose-50 focus:ring-rose-400" : "border-slate-200 focus:ring-teal-400"}`}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmingDO(null)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">
                Batal
              </button>
              <button 
                onClick={handleConfirmDO} 
                disabled={saving || receivedItems.some(i => i.received_quantity !== i.quantity_ordered && !i.notes)}
                className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-teal-600/30 transition-all"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />} 
                Konfirmasi Penerimaan
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/40 p-6">
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Cari nomor surat jalan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 text-sm"
              />
            </div>

            {loading ? (
              <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-slate-400" size={32} /></div>
            ) : filteredDOs.length === 0 ? (
              <div className="text-center p-12 text-slate-500">Tidak ada pengiriman untuk Anda.</div>
            ) : (
              <div className="grid gap-4">
                {filteredDOs.map(doItem => (
                  <div key={doItem.id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-shadow bg-white flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <span className="font-black text-slate-800 text-lg">{doItem.do_number}</span>
                        {doItem.status_penerimaan === "Pending" ? (
                          <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-md">Dalam Perjalanan</span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-md">Selesai (Diterima)</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">
                        Dikirim: {new Date(doItem.delivery_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })} • Driver: {doItem.driver_name || "-"}
                      </p>
                      <p className="text-xs text-slate-400 mt-2">{doItem.delivery_order_items.length} jenis barang</p>
                    </div>
                    
                    {doItem.status_penerimaan === "Pending" ? (
                      <button 
                        onClick={() => handleOpenConfirm(doItem)}
                        className="bg-teal-50 text-teal-700 hover:bg-teal-600 hover:text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors border border-teal-200 hover:border-teal-600"
                      >
                        Terima Barang <ArrowRight size={16} />
                      </button>
                    ) : (
                      <span className="text-emerald-600 font-bold flex items-center gap-2 text-sm bg-emerald-50 px-4 py-2 rounded-xl">
                        <CheckCircle size={18} /> Diterima
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
