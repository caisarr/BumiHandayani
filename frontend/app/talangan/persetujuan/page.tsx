"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { ArrowLeft, Loader2, CheckCircle, XCircle, Clock, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import RoleGuard from "@/components/RoleGuard";

type Talangan = {
  id: number;
  talangan_number: string;
  talangan_date: string;
  status: string;
  total_amount: number;
  notes: string;
  contacts: { name: string } | null;
  delivery_orders: { do_number: string } | null;
  talangan_items: { description: string; quantity: number; unit_price: number; subtotal: number }[];
};

const statusConfig: Record<string, { color: string }> = {
  Pending:  { color: "bg-amber-100 text-amber-700 border-amber-200" },
  Approved: { color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  Rejected: { color: "bg-rose-100 text-rose-600 border-rose-200" },
};

function TalanganPersetujuanContent() {
  const [list, setList] = useState<Talangan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try { const r = await api.get("/talangan"); setList(r.data); }
    catch { toast.error("Gagal memuat data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAction = async (id: number, action: "approve" | "reject") => {
    setProcessingId(id);
    try {
      await api.patch(`/talangan/${id}/${action}`);
      toast.success(action === "approve" ? "Talangan disetujui — stok diperbarui" : "Talangan ditolak");
      fetchData();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || "Gagal memproses");
    } finally { setProcessingId(null); }
  };

  const pending = list.filter(t => t.status === "Pending");
  const processed = list.filter(t => t.status !== "Pending");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Persetujuan Talangan</h1>
          <p className="text-slate-500 text-sm">Panel Bendahara · Tinjau dan setujui pengajuan talangan dari dapur</p>
        </div>
        {pending.length > 0 && (
          <span className="ml-auto bg-amber-500 text-white text-sm font-black px-3 py-1.5 rounded-full">
            {pending.length} pending
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center p-16"><Loader2 className="animate-spin text-slate-300" size={32} /></div>
      ) : (
        <div className="space-y-4">
          {/* PENDING */}
          {pending.length > 0 && (
            <div className="glass-panel rounded-3xl border border-amber-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-amber-50 border-b border-amber-200 flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center shrink-0">
                  <Clock size={15} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-amber-800">Menunggu Persetujuan Bendahara</p>
                  <p className="text-xs text-amber-600">{pending.length} talangan belum ditindaklanjuti</p>
                </div>
              </div>
              <div className="divide-y divide-amber-100">
                {pending.map(tal => (
                  <div key={tal.id} className="p-5 hover:bg-amber-50/30 transition">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-black text-slate-800">{tal.talangan_number}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-sm font-bold text-slate-600">{tal.contacts?.name}</span>
                          {tal.delivery_orders && (
                            <span className="text-xs bg-slate-100 text-slate-500 font-mono px-2 py-0.5 rounded">SJ: {tal.delivery_orders.do_number}</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mb-3">
                          {new Date(tal.talangan_date).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {tal.talangan_items?.map((item, i) => (
                            <span key={i} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-xl">
                              <strong>{item.description}</strong> × {item.quantity}
                              <span className="text-slate-400 ml-1">= Rp {Number(item.subtotal).toLocaleString()}</span>
                            </span>
                          ))}
                        </div>
                        {tal.notes && <p className="text-xs text-slate-500 italic mb-2">&quot;{tal.notes}&quot;</p>}
                        <p className="text-xl font-black text-amber-700">Rp {Number(tal.total_amount).toLocaleString()}</p>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <button onClick={() => handleAction(tal.id, "approve")} disabled={processingId === tal.id}
                          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition shadow-sm disabled:bg-slate-300">
                          {processingId === tal.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />} Setujui
                        </button>
                        <button onClick={() => handleAction(tal.id, "reject")} disabled={processingId === tal.id}
                          className="flex items-center gap-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-4 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-50">
                          <XCircle size={14} /> Tolak
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pending.length === 0 && (
            <div className="text-center py-6 text-sm text-emerald-600 font-medium bg-emerald-50 rounded-2xl border border-emerald-200">
              ✓ Semua talangan sudah ditindaklanjuti.
            </div>
          )}

          {/* RIWAYAT */}
          {processed.length > 0 && (
            <div className="glass-panel rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <ClipboardList size={16} className="text-slate-400" />
                <p className="font-bold text-slate-700">Riwayat Talangan</p>
              </div>
              <div className="divide-y divide-slate-100">
                {processed.map(tal => {
                  const cfg = statusConfig[tal.status] || { color: "bg-slate-100 text-slate-600 border-slate-200" };
                  return (
                    <div key={tal.id} className="p-4 hover:bg-slate-50/60 transition flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-bold text-slate-700 text-sm">{tal.talangan_number}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>{tal.status}</span>
                        </div>
                        <p className="text-xs text-slate-500">{tal.contacts?.name} · Rp {Number(tal.total_amount).toLocaleString()}</p>
                      </div>
                      <p className="text-xs text-slate-400 shrink-0">
                        {new Date(tal.talangan_date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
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

export default function TalanganPersetujuanPage() {
  return (
    <RoleGuard allowedRoles={["superadmin", "keuangan", "manager"]}>
      <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
        <TalanganPersetujuanContent />
      </div>
    </RoleGuard>
  );
}
