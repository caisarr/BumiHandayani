"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/axios";
import { useRole } from "@/lib/useRole";
import {
  ClipboardList,
  FileText,
  Clock,
  CheckCircle,
  PackageX,
  Banknote,
  Loader2,
  ArrowRight
} from "lucide-react";

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function DapurDashboardPage() {
  const router = useRouter();
  const { role, picContactId, picContactName, loading: roleLoading } = useRole();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    prPending: 0,
    unpaidTotal: 0,
    recentInvoices: [] as any[],
  });

  // Proteksi: hanya pic_dapur yang boleh akses
  useEffect(() => {
    if (!roleLoading && role !== "pic_dapur") {
      router.replace("/");
    }
  }, [role, roleLoading, router]);

  useEffect(() => {
    if (!picContactId) return;
    
    const fetchDashboard = async () => {
      try {
        const [prRes, invRes] = await Promise.all([
          api.get("/purchase-requests"),
          api.get("/invoices")
        ]);

        // Filter PR milik dapur ini yang statusnya Pending
        const myPRs = (prRes.data || []).filter(
          (pr: any) => pr.contact_id === picContactId && pr.status === "Pending"
        );

        // Filter invoice milik dapur ini
        const myInvoices = (invRes.data || []).filter(
          (inv: any) => inv.contact_id === picContactId
        );

        // Sort invoice terbaru dulu
        myInvoices.sort(
          (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        const totalUnpaid = myInvoices
          .filter((i: any) => i.status === "Unpaid")
          .reduce((sum: number, i: any) => sum + (i.total || 0), 0);

        setSummary({
          prPending: myPRs.length,
          unpaidTotal: totalUnpaid,
          recentInvoices: myInvoices.slice(0, 3), // Ambil 3 terakhir
        });
      } catch (error) {
        console.error("Gagal memuat dashboard", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [picContactId]);

  if (roleLoading || (role === "pic_dapur" && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Selamat Datang 👋
          </h1>
          <p className="text-slate-500 mt-1">
            {picContactName || "Dapur Anda"}
          </p>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {/* Card Permintaan Diproses */}
          <Link href="/dapur/pos" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group block">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <ClipboardList size={24} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Permintaan (Diproses)
                </p>
                <p className="text-3xl font-black text-slate-900 mt-1">
                  {summary.prPending} <span className="text-sm font-medium text-slate-500">dokumen</span>
                </p>
              </div>
            </div>
            <div className="flex items-center text-xs font-bold text-indigo-600 gap-1 group-hover:gap-2 transition-all">
              Buat Permintaan Baru <ArrowRight size={14} />
            </div>
          </Link>

          {/* Card Tagihan Belum Lunas */}
          <Link href="/dapur/riwayat" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:border-amber-300 transition-all group block">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock size={24} className="text-amber-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Tagihan Belum Lunas
                </p>
                <p className="text-3xl font-black text-slate-900 mt-1">
                  {formatRupiah(summary.unpaidTotal)}
                </p>
              </div>
            </div>
            <div className="flex items-center text-xs font-bold text-amber-600 gap-1 group-hover:gap-2 transition-all">
              Lihat Riwayat Tagihan <ArrowRight size={14} />
            </div>
          </Link>
        </div>

        {/* RECENT INVOICES & QUICK ACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-full">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  <FileText size={18} className="text-slate-400" />
                  Tagihan Terakhir
                </h2>
                <Link href="/dapur/riwayat" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
                  Lihat Semua
                </Link>
              </div>

              {summary.recentInvoices.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  Belum ada riwayat tagihan.
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {summary.recentInvoices.map((inv) => (
                    <div key={inv.id} className="p-5 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-800 text-sm">
                          {formatDate(inv.date)}
                        </p>
                        <p className="font-black text-slate-900">
                          {formatRupiah(inv.total || 0)}
                        </p>
                      </div>
                      <div>
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                          inv.status === "Paid" 
                            ? "bg-emerald-100 text-emerald-700" 
                            : "bg-amber-100 text-amber-700"
                        }`}>
                          {inv.status === "Paid" ? "Lunas" : "Belum Lunas"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <Link href="/retur/ajukan" className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex items-center gap-4 group">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <PackageX size={20} className="text-slate-600" />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">Ajukan Retur</p>
                <p className="text-xs text-slate-500">Pengembalian barang rusak</p>
              </div>
            </Link>

            <Link href="/talangan/ajukan" className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex items-center gap-4 group">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <Banknote size={20} className="text-slate-600" />
              </div>
              <div>
                <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">Ajukan Talangan</p>
                <p className="text-xs text-slate-500">Klaim belanja mandiri</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
