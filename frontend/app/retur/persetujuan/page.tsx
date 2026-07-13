"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { ArrowLeft, Loader2, CheckCircle, XCircle, Clock, ClipboardList, PackageX } from "lucide-react";
import { toast } from "sonner";
import RoleGuard from "@/components/RoleGuard";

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

const statusConfig: Record<string, { color: string }> = {
  Pending:  { color: "bg-amber-100 text-amber-700 border-amber-200" },
  Approved: { color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  Rejected: { color: "bg-rose-100 text-rose-600 border-rose-200" },
};

function isWithin24h(dateStr: string) {
  return new Date().getTime() - new Date(dateStr).getTime() < 24 * 60 * 60 * 1000;
}

function ReturPersetujuanContent() {
  const [list, setList] = useState<Retur[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try { const r = await api.get("/retur"); setList(r.data); }
    catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAction = async (id: number, action: "approve" | "reject") => {
    setProcessingId(id);
    try {
      await api.patch(`/retur/${id}/${action}`);
      toast.success(action === "approve" ? "Retur disetujui — stok dikembalikan" : "Retur ditolak");
      fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal memproses");
    } finally { setProcessingId(null); }
  };

  const pending = list.filter(r => r.status === "Pending");
  const processed = list.filter(r => r.status !== "Pending");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PackageX size={22} className="text-rose-500" /> Persetujuan Retur
          </h1>
          <p className="text-slate-500 text-sm">Panel Admin Pengadaan · Tinjau dan setujui pengajuan retur dari dapur</p>
        </div>
        {pending.length > 0 && (
          <span className="ml-auto bg-rose-500 text-white text-sm font-black px-3 py-1.5 rounded-full">{pending.length} pending</span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-16"><Loader2 className="animate-spin text-slate-300" size={32} /></div>
      ) : (
        <div className="space-y-4">
          {/* PENDING */}
          {pending.length > 0 && (
            <div className="glass-panel rounded-3xl border border-rose-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-500 flex items-center justify-center shrink-0">
                  <Clock size={15} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-rose-800">Menunggu Persetujuan Admin Pengadaan</p>
                  <p className="text-xs text-rose-600">{pending.length} retur belum ditindaklanjuti</p>
                </div>
              </div>
              <div className="divide-y divide-rose-100">
                {pending.map(retur => {
                  const doDate = retur.delivery_orders?.delivery_date;
                  const stillOpen = doDate ? isWithin24h(doDate) : false;
                  return (
                    <div key={retur.id} className="p-5 hover:bg-rose-50/30 transition">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-black text-slate-800">{retur.retur_number}</span>
                            <span className="text-slate-300">·</span>
                            <span className="text-sm font-bold text-slate-600">{retur.contacts?.name}</span>
                            {retur.delivery_orders && (
                              <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-lg font-mono">
                                SJ: {retur.delivery_orders.do_number}
                              </span>
                            )}
                            {!stillOpen && doDate && (
                              <span className="text-xs bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-lg font-bold">&gt;24 jam</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mb-3">
                            Diajukan: {new Date(retur.retur_date).toLocaleString("id-ID")}
                          </p>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {retur.retur_items?.map((item, i) => (
                              <div key={i} className="text-xs bg-rose-50 border border-rose-100 text-rose-700 px-3 py-1.5 rounded-xl">
                                <strong>{item.products?.name || `Produk #${item.product_id}`}</strong>
                                <span className="text-rose-400"> · </span>
                                {item.quantity} unit
                                <span className="text-rose-400"> · </span>
                                <em>{item.reason}</em>
                              </div>
                            ))}
                          </div>
                          {retur.notes && <p className="text-xs text-slate-500 italic">"{retur.notes}"</p>}
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <button onClick={() => handleAction(retur.id, "approve")} disabled={processingId === retur.id}
                            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition shadow-sm disabled:bg-slate-300">
                            {processingId === retur.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />} Setujui
                          </button>
                          <button onClick={() => handleAction(retur.id, "reject")} disabled={processingId === retur.id}
                            className="flex items-center gap-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-4 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-50">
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

          {pending.length === 0 && (
            <div className="text-center py-6 text-sm text-emerald-600 font-medium bg-emerald-50 rounded-2xl border border-emerald-200">
              ✓ Semua retur sudah ditindaklanjuti.
            </div>
          )}

          {/* RIWAYAT */}
          {processed.length > 0 && (
            <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <ClipboardList size={16} className="text-slate-400" />
                <p className="font-bold text-slate-700">Riwayat Retur</p>
              </div>
              <div className="divide-y divide-slate-100">
                {processed.map(retur => {
                  const cfg = statusConfig[retur.status] || { color: "bg-slate-100 text-slate-600 border-slate-200" };
                  return (
                    <div key={retur.id} className="p-4 hover:bg-slate-50/60 transition flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-bold text-slate-700 text-sm">{retur.retur_number}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>{retur.status}</span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {retur.contacts?.name}
                          {retur.delivery_orders && ` · SJ: ${retur.delivery_orders.do_number}`}
                        </p>
                      </div>
                      <p className="text-xs text-slate-400 shrink-0">
                        {new Date(retur.retur_date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ReturPersetujuanPage() {
  return (
    <RoleGuard allowedRoles={["superadmin", "admin_pengadaan", "manager"]}>
      <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
        <ReturPersetujuanContent />
      </div>
    </RoleGuard>
  );
}
