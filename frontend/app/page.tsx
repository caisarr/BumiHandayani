"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/axios";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard, Package, ShoppingCart, History,
  TrendingUp, ArrowRight, BookOpen, Calendar, Loader2,
  LayoutList, DollarSign, RefreshCw, Zap, CreditCard,
  Wallet, AlertTriangle, Truck, PackageX, Banknote,
  Activity, X, ChevronRight, Store
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRole } from "@/lib/useRole";

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);

const menuItems = [
  { href: "/pos", icon: ShoppingCart, title: "Penjualan & Invoice", desc: "Input transaksi harian kasir", gradient: "from-blue-500 to-indigo-600", iconBg: "bg-blue-500/10", iconColor: "text-blue-600" },
  { href: "/invoices/grouped", icon: LayoutList, title: "Rekap Penjualan", desc: "Pantau omzet & profit harian", gradient: "from-emerald-500 to-teal-600", iconBg: "bg-emerald-500/10", iconColor: "text-emerald-600" },
  { href: "/products", icon: Package, title: "Stok & Gudang", desc: "Master data & Opname", gradient: "from-purple-500 to-violet-600", iconBg: "bg-purple-500/10", iconColor: "text-purple-600" },
  { href: "/transactions", icon: History, title: "Riwayat Transaksi", desc: "Seluruh data invoice", gradient: "from-indigo-500 to-blue-700", iconBg: "bg-indigo-500/10", iconColor: "text-indigo-600" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { role, loading: roleLoading } = useRole();
  const [loading, setLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [applying, setApplying] = useState(false);
  
  const [summary, setSummary] = useState<any>(null);
  const [cashAccounts, setCashAccounts] = useState<any[]>([]);

  // Modal State
  const [activeModal, setActiveModal] = useState<string | null>(null);

  useEffect(() => {
    if (!roleLoading && role === "pic_dapur") {
      router.replace("/dapur/dashboard");
    }
  }, [role, roleLoading, router]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsError(false);
        setLoading(true);
        const [sumRes, cashRes] = await Promise.all([
          api.get(`/dashboard/summary`),
          api.get(`/cash-accounts`).catch(() => ({ data: [] }))
        ]);
        setSummary(sumRes.data);
        setCashAccounts(cashRes.data);
      } catch (error) {
        console.error("Dashboard Error:", error);
        setIsError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleApplyPrices = async () => {
    const isConfirmed = confirm("Apakah hari ini HARI MINGGU?\n\nAksi ini akan memindahkan 'Harga Minggu Depan' menjadi harga aktif di kasir. Lanjutkan?");
    if (!isConfirmed) return;
    setApplying(true);
    try {
      const { error } = await supabase.rpc("apply_future_prices");
      if (error) throw error;
      toast.success("Sukses! Harga baru sudah aktif di kasir.");
      window.location.reload();
    } catch (error: any) {
      toast.error("Gagal update harga: " + error.message);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8 font-sans text-slate-900 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 mt-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">Dashboard Interaktif</span>
            </h1>
            <p className="text-slate-500 mt-1 text-sm flex items-center gap-2">
              <Calendar size={14} className="text-indigo-400" />
              {new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleApplyPrices} disabled={applying} variant="outline" className="flex items-center gap-2 text-sm font-bold border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-all bg-white rounded-xl shadow-sm">
              {applying ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Harga Minggu
            </Button>
          </div>
        </div>

        {isError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3">
            <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            <p className="text-sm font-medium">Gagal memuat data. Periksa koneksi backend.</p>
          </div>
        )}

        {/* TODAY'S HIGHLIGHTS */}
        {!loading && summary?.today_summary && (
          <div className="mb-8 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Activity size={100} />
            </div>
            <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Activity size={16} className="text-blue-500" /> Ringkasan Hari Ini
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                <p className="text-xs font-bold text-blue-500 uppercase mb-1">PR Masuk (Dapur)</p>
                <p className="text-2xl font-black text-blue-700">{summary.today_summary.pr_masuk}</p>
              </div>
              <div className="bg-fuchsia-50 border border-fuchsia-100 rounded-2xl p-4">
                <p className="text-xs font-bold text-fuchsia-500 uppercase mb-1">PO Dibuat</p>
                <p className="text-2xl font-black text-fuchsia-700">{summary.today_summary.po_dibuat}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
                <p className="text-xs font-bold text-emerald-500 uppercase mb-1">SJ Diterima Dapur</p>
                <p className="text-2xl font-black text-emerald-700">{summary.today_summary.sj_selesai}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
          {/* MAIN METRICS (Left: 8 cols) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5 h-fit">
            
            {/* 1. RINGKASAN STOK (INTERACTIVE) */}
            <div onClick={() => setActiveModal("stock")} className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-slate-500/10 bg-gradient-to-br from-slate-700 to-slate-900 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-500/30 transition-all duration-300 cursor-pointer">
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
                      <Package size={20} className="text-slate-200" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Ringkasan Stok</span>
                  </div>
                  <ChevronRight size={18} className="text-slate-400 group-hover:text-white transition-colors" />
                </div>
                {loading ? (
                  <div className="h-10 w-40 bg-white/10 rounded-lg animate-pulse mt-2" />
                ) : (
                  <>
                    <p className="text-3xl md:text-4xl font-black tracking-tight mt-1">{formatRupiah(summary?.inventory?.value || 0)}</p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 font-semibold">
                      <span className="bg-white/10 px-2 py-1 rounded-md">{summary?.inventory?.items || 0} Jenis</span>
                      <span className="bg-white/10 px-2 py-1 rounded-md">{summary?.inventory?.qty || 0} Qty</span>
                      {summary?.inventory?.low_stock > 0 && (
                        <span className="bg-rose-500/20 text-rose-300 px-2 py-1 rounded-md flex items-center gap-1">
                          <AlertTriangle size={12}/> {summary.inventory.low_stock} Kritis
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 2. PENJUALAN (INTERACTIVE) */}
            <div onClick={() => setActiveModal("sales")} className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-blue-500/20 bg-gradient-to-br from-blue-500 to-indigo-600 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/40 transition-all duration-300 cursor-pointer">
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                      <DollarSign size={20} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest opacity-90">Penjualan (Bulan Ini)</span>
                  </div>
                  <ChevronRight size={18} className="text-indigo-200 group-hover:text-white transition-colors" />
                </div>
                {loading ? (
                  <div className="h-10 w-40 bg-white/20 rounded-lg animate-pulse mt-2" />
                ) : (
                  <>
                    <p className="text-3xl md:text-4xl font-black tracking-tight mt-1">{formatRupiah(summary?.sales?.total || 0)}</p>
                    <div className="mt-4 flex items-center gap-2 text-xs opacity-90 font-semibold">
                      <span className="bg-white/20 px-2 py-1 rounded-md">{summary?.sales?.transactions || 0} Transaksi</span>
                      <span className="bg-emerald-400/20 text-emerald-100 px-2 py-1 rounded-md">Profit: {formatRupiah(summary?.sales?.profit || 0)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 3. HUTANG (INTERACTIVE) */}
            <div onClick={() => setActiveModal("debts")} className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-rose-500/20 bg-gradient-to-br from-rose-500 to-pink-600 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-rose-500/40 transition-all duration-300 cursor-pointer">
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                      <CreditCard size={20} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest opacity-90">Hutang Usaha</span>
                  </div>
                  <ChevronRight size={18} className="text-rose-200 group-hover:text-white transition-colors" />
                </div>
                {loading ? (
                  <div className="h-10 w-40 bg-white/20 rounded-lg animate-pulse mt-2" />
                ) : (
                  <>
                    <p className="text-3xl md:text-4xl font-black tracking-tight mt-1">{formatRupiah(summary?.debts?.total || 0)}</p>
                    <div className="mt-4 flex items-center">
                       <span className="text-xs opacity-90 bg-white/20 px-2 py-1 rounded-md font-medium text-rose-50">Utang yang blm dibayar</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 4. PIUTANG (INTERACTIVE) */}
            <div onClick={() => setActiveModal("receivables")} className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-amber-500/20 bg-gradient-to-br from-amber-400 to-orange-500 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/40 transition-all duration-300 cursor-pointer">
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                      <BookOpen size={20} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest opacity-90">Piutang Usaha</span>
                  </div>
                  <ChevronRight size={18} className="text-amber-100 group-hover:text-white transition-colors" />
                </div>
                {loading ? (
                  <div className="h-10 w-40 bg-white/20 rounded-lg animate-pulse mt-2" />
                ) : (
                  <>
                    <p className="text-3xl md:text-4xl font-black tracking-tight mt-1">{formatRupiah(summary?.receivables?.total || 0)}</p>
                    <div className="mt-4 flex items-center">
                       <span className="text-xs opacity-90 bg-white/20 px-2 py-1 rounded-md font-medium text-amber-50">Tagihan pelanggan blm lunas</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* SIDE PANEL (Right: 4 cols) - CASH ACCOUNTS & DAPUR STATUS */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* CASH ACCOUNTS WIDGET */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl shadow-slate-900/20 border border-slate-800">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Wallet size={16} className="text-emerald-400" /> Saldo Kas & Bank
              </h2>
              {loading ? (
                <div className="space-y-4">
                  <div className="h-12 bg-white/10 rounded-xl animate-pulse" />
                  <div className="h-12 bg-white/10 rounded-xl animate-pulse" />
                </div>
              ) : cashAccounts.length === 0 ? (
                <div className="text-slate-500 text-sm italic">Belum ada akun kas.</div>
              ) : (
                <div className="space-y-3">
                  {cashAccounts.map(account => (
                    <div key={account.id} className="bg-slate-800/50 p-4 rounded-2xl flex justify-between items-center border border-slate-700/50 hover:bg-slate-800 transition-colors">
                      <span className="text-sm font-semibold text-slate-300">{account.name}</span>
                      <span className="font-black text-emerald-400">{formatRupiah(account.balance)}</span>
                    </div>
                  ))}
                  <Link href="/receipts" className="block text-center text-xs font-bold text-indigo-400 hover:text-indigo-300 mt-4 bg-indigo-500/10 py-2 rounded-xl border border-indigo-500/20 transition-colors">
                    Kelola Kas & Penerimaan →
                  </Link>
                </div>
              )}
            </div>

            {/* DAPUR STATUS WIDGET */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex-1">
              <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Store size={16} className="text-rose-500" /> Monitor Dapur (7 Hari)
              </h2>
              {loading ? (
                <div className="space-y-3">
                  <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                  <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-2">BELUM SUBMIT PERMINTAAN (PR)</p>
                    <div className="flex flex-wrap gap-2">
                      {summary?.dapur_status?.belum_pr?.length === 0 ? (
                        <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md font-medium">Semua sudah submit ✓</span>
                      ) : (
                        summary?.dapur_status?.belum_pr?.map((d: any) => (
                          <span key={d.id} className="text-xs bg-rose-50 text-rose-600 border border-rose-200 px-2.5 py-1 rounded-lg font-semibold">
                            {d.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-2">BELUM TERIMA PENGIRIMAN (SJ)</p>
                    <div className="flex flex-wrap gap-2">
                      {summary?.dapur_status?.belum_terima_barang?.length === 0 ? (
                        <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md font-medium">Semua sudah terima ✓</span>
                      ) : (
                        summary?.dapur_status?.belum_terima_barang?.map((d: any) => (
                          <span key={d.id} className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-lg font-semibold">
                            {d.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* DISTRIBUSI INFO */}
        {!loading && summary?.distribution && (
          <div className="mb-10 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Truck size={16} className="text-orange-500" />
              <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest">Status Distribusi (Aktif)</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <Link href="/surat-jalan" className="rounded-2xl p-4 border border-slate-200 bg-slate-50 hover:shadow-md hover:-translate-y-0.5 transition-all text-center">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">SJ Draft</p>
                <p className="text-2xl font-black text-slate-700">{summary.distribution.sj_draft}</p>
              </Link>
              <Link href="/surat-jalan" className="rounded-2xl p-4 border border-blue-200 bg-blue-50 hover:shadow-md hover:-translate-y-0.5 transition-all text-center">
                <p className="text-xs font-bold text-blue-600 uppercase mb-1">SJ Dalam Perjalanan</p>
                <p className="text-2xl font-black text-blue-700">{summary.distribution.sj_delivered}</p>
              </Link>
              <Link href="/surat-jalan" className="rounded-2xl p-4 border border-emerald-200 bg-emerald-50 hover:shadow-md hover:-translate-y-0.5 transition-all text-center">
                <p className="text-xs font-bold text-emerald-600 uppercase mb-1">SJ Diterima Dapur</p>
                <p className="text-2xl font-black text-emerald-700">{summary.distribution.sj_confirmed}</p>
              </Link>
              <Link href="/talangan/persetujuan" className={`rounded-2xl p-4 border hover:shadow-md hover:-translate-y-0.5 transition-all text-center ${summary.distribution.talangan_pending > 0 ? 'border-amber-300 bg-amber-50 animate-pulse' : 'border-slate-200 bg-slate-50'}`}>
                <p className="text-[10px] font-bold text-amber-600 uppercase mb-1 flex items-center justify-center gap-1"><Banknote size={12} /> Talangan Pending</p>
                <p className={`text-2xl font-black ${summary.distribution.talangan_pending > 0 ? 'text-amber-700' : 'text-slate-400'}`}>{summary.distribution.talangan_pending}</p>
              </Link>
              <Link href="/retur/persetujuan" className={`rounded-2xl p-4 border hover:shadow-md hover:-translate-y-0.5 transition-all text-center ${summary.distribution.retur_pending > 0 ? 'border-rose-300 bg-rose-50 animate-pulse' : 'border-slate-200 bg-slate-50'}`}>
                <p className="text-[10px] font-bold text-rose-600 uppercase mb-1 flex items-center justify-center gap-1"><PackageX size={12} /> Retur Pending</p>
                <p className={`text-2xl font-black ${summary.distribution.retur_pending > 0 ? 'text-rose-700' : 'text-slate-400'}`}>{summary.distribution.retur_pending}</p>
              </Link>
            </div>
          </div>
        )}

        {/* MENU CEPAT */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={16} className="text-indigo-500" />
            <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest">Akses Cepat</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-3xl p-5 flex flex-col gap-3 relative overflow-hidden hover:shadow-xl hover:-translate-y-1 cursor-pointer transition-all border border-slate-200 bg-white shadow-sm"
              >
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                <div className={`w-12 h-12 ${item.iconBg} rounded-2xl flex items-center justify-center ${item.iconColor} group-hover:scale-110 transition-transform duration-300`}>
                  <item.icon size={24} />
                </div>
                <div className="mt-1">
                  <h3 className="font-bold text-slate-800 text-sm leading-tight group-hover:text-indigo-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-500 text-xs mt-1 line-clamp-1 font-medium">{item.desc}</p>
                </div>
                <ArrowRight size={16} className="absolute bottom-5 right-5 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all duration-300" />
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* INTERACTIVE MODALS */}
      {activeModal === "sales" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-blue-50/50">
              <h3 className="font-black text-lg text-slate-800 flex items-center gap-2"><DollarSign size={20} className="text-blue-600"/> Rincian Penjualan</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-slate-500 mb-1">TOTAL OMZET BULAN INI</p>
                <p className="text-2xl font-black text-slate-800">{formatRupiah(summary?.sales?.total || 0)}</p>
              </div>
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                <p className="text-xs font-bold text-emerald-600 mb-1">ESTIMASI PROFIT KOTOR</p>
                <p className="text-2xl font-black text-emerald-700">{formatRupiah(summary?.sales?.profit || 0)}</p>
              </div>
              <div className="pt-2 text-center">
                <Link href="/invoices/grouped" className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1">Lihat Rekap Dapur <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeModal === "stock" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-800">
              <h3 className="font-black text-lg text-white flex items-center gap-2"><Package size={20} className="text-slate-400"/> Rincian Stok</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs font-bold text-slate-500 mb-1">VALUASI INVENTORY (FIFO)</p>
                  <p className="text-2xl font-black text-slate-800">{formatRupiah(summary?.inventory?.value || 0)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                  <p className="text-xs font-bold text-indigo-500 mb-1">TOTAL JENIS</p>
                  <p className="text-xl font-black text-indigo-700">{summary?.inventory?.items} Item</p>
                </div>
                <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100">
                  <p className="text-xs font-bold text-rose-500 mb-1">STOK KRITIS</p>
                  <p className="text-xl font-black text-rose-700">{summary?.inventory?.low_stock} Item</p>
                </div>
              </div>
              <div className="pt-2 text-center">
                <Link href="/products" className="text-sm font-bold text-slate-700 hover:text-slate-900 flex items-center justify-center gap-1">Master Stok <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeModal === "debts" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-rose-100 flex justify-between items-center bg-rose-500 text-white">
              <h3 className="font-black text-lg flex items-center gap-2"><CreditCard size={20}/> Rincian Hutang Usaha</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 text-rose-200 hover:text-white rounded-full hover:bg-rose-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 text-center">
                <p className="text-xs font-bold text-rose-500 mb-1">TOTAL HUTANG BELUM LUNAS</p>
                <p className="text-3xl font-black text-rose-700">{formatRupiah(summary?.debts?.total || 0)}</p>
              </div>
              <p className="text-xs text-slate-500 text-center">Hutang secara otomatis tercatat ketika Gudang mengkonfirmasi Penerimaan Barang dari Supplier.</p>
              <div className="pt-2 text-center">
                <Link href="/debts" className="text-sm font-bold text-rose-600 hover:text-rose-700 flex items-center justify-center gap-1">Kelola Hutang <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeModal === "receivables" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-amber-100 flex justify-between items-center bg-amber-500 text-white">
              <h3 className="font-black text-lg flex items-center gap-2"><BookOpen size={20}/> Rincian Piutang Usaha</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 text-amber-100 hover:text-white rounded-full hover:bg-amber-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 text-center">
                <p className="text-xs font-bold text-amber-600 mb-1">TOTAL PIUTANG BELUM LUNAS</p>
                <p className="text-3xl font-black text-amber-700">{formatRupiah(summary?.receivables?.total || 0)}</p>
              </div>
              <p className="text-xs text-slate-500 text-center">Tagihan yang belum dilunasi oleh pelanggan atau dapur secara internal.</p>
              <div className="pt-2 text-center">
                <Link href="/transactions?status=Unpaid" className="text-sm font-bold text-amber-600 hover:text-amber-700 flex items-center justify-center gap-1">Lihat Piutang <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
