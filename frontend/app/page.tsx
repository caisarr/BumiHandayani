"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/axios";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  History,
  TrendingUp,
  ArrowRight,
  BookOpen,
  Calendar,
  Loader2,
  LayoutList,
  DollarSign,
  RefreshCw,
  Zap,
  CreditCard,
  Wallet,
  AlertTriangle,
  Truck,
  PackageX,
  Banknote
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);

const menuItems = [
  {
    href: "/pos",
    icon: ShoppingCart,
    title: "Penjualan & Invoice",
    desc: "Input transaksi harian kasir",
    gradient: "from-blue-500 to-indigo-600",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600",
  },
  {
    href: "/invoices/grouped",
    icon: LayoutList,
    title: "Rekap Penjualan",
    desc: "Pantau omzet & profit harian",
    gradient: "from-emerald-500 to-teal-600",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600",
  },
  {
    href: "/products",
    icon: Package,
    title: "Stok & Gudang",
    desc: "Master data & Opname",
    gradient: "from-purple-500 to-violet-600",
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-600",
  },
  {
    href: "/transactions",
    icon: History,
    title: "Riwayat Transaksi",
    desc: "Seluruh data invoice",
    gradient: "from-indigo-500 to-blue-700",
    iconBg: "bg-indigo-500/10",
    iconColor: "text-indigo-600",
  },
];

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [applying, setApplying] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsError(false);
        setLoading(true);
        const res = await api.get(`/dashboard/summary`);
        setSummary(res.data);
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
    <div className="min-h-screen p-4 md:p-6 lg:p-8 font-sans text-slate-900 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 mt-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">Dashboard Analitik</span>
            </h1>
            <p className="text-slate-500 mt-1 text-sm flex items-center gap-2">
              <Calendar size={14} className="text-indigo-400" />
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long", year: "numeric", month: "long", day: "numeric",
              })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleApplyPrices}
              disabled={applying}
              variant="outline"
              className="flex items-center gap-2 text-sm font-bold border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-all bg-white"
            >
              {applying ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              Harga Minggu
            </Button>
          </div>
        </div>

        {/* ERROR BANNER */}
        {isError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3">
            <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            <p className="text-sm font-medium">Gagal memuat data. Periksa koneksi backend.</p>
          </div>
        )}

        {/* METRICS GRID - 3x2 Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          
          {/* 1. RINGKASAN STOK */}
          <Link href="/products" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-slate-500/10 bg-gradient-to-br from-slate-700 to-slate-900 stat-card-glow group hover:-translate-y-1 transition-transform duration-300 cursor-pointer block">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <Package size={20} className="text-slate-200" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Ringkasan Stok</span>
                </div>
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
          </Link>

          {/* 2. PENJUALAN */}
          <Link href="/invoices/grouped" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-blue-500/20 bg-gradient-to-br from-blue-500 to-indigo-600 stat-card-glow group hover:-translate-y-1 transition-transform duration-300 cursor-pointer block">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <DollarSign size={20} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest opacity-90">Penjualan (Bulan Ini)</span>
                </div>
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
          </Link>

          {/* 3. PEMBELIAN */}
          <Link href="/purchases" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-violet-500/20 bg-gradient-to-br from-violet-500 to-fuchsia-600 stat-card-glow group hover:-translate-y-1 transition-transform duration-300 cursor-pointer block">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <ShoppingCart size={20} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest opacity-90">Pembelian (Bulan Ini)</span>
                </div>
              </div>
              {loading ? (
                <div className="h-10 w-40 bg-white/20 rounded-lg animate-pulse mt-2" />
              ) : (
                <>
                  <p className="text-3xl md:text-4xl font-black tracking-tight mt-1">{formatRupiah(summary?.purchases?.total || 0)}</p>
                  <div className="mt-4 flex items-center gap-2 text-xs opacity-90 font-semibold">
                    <span className="bg-white/20 px-2 py-1 rounded-md">{summary?.purchases?.transactions || 0} PO</span>
                  </div>
                </>
              )}
            </div>
          </Link>

          {/* 4. PIUTANG USAHA */}
          <Link href="/transactions?status=Unpaid" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-amber-500/20 bg-gradient-to-br from-amber-400 to-orange-500 stat-card-glow group hover:-translate-y-1 transition-transform duration-300 cursor-pointer block">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <BookOpen size={20} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest opacity-90">Piutang Usaha</span>
                </div>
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
          </Link>

          {/* 5. HUTANG USAHA */}
          <Link href="/debts" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-rose-500/20 bg-gradient-to-br from-rose-500 to-pink-600 stat-card-glow group hover:-translate-y-1 transition-transform duration-300 cursor-pointer block">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <CreditCard size={20} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest opacity-90">Hutang Usaha</span>
                </div>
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
          </Link>

          {/* 6. PENERIMAAN KAS */}
          <Link href="/receipts" className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-emerald-500/20 bg-gradient-to-br from-emerald-400 to-teal-500 stat-card-glow group hover:-translate-y-1 transition-transform duration-300 cursor-pointer block">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <Wallet size={20} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest opacity-90">Penerimaan Lainnya</span>
                </div>
              </div>
              {loading ? (
                <div className="h-10 w-40 bg-white/20 rounded-lg animate-pulse mt-2" />
              ) : (
                <>
                  <p className="text-3xl md:text-4xl font-black tracking-tight mt-1">{formatRupiah(summary?.cash_receipts?.total_this_month || 0)}</p>
                  <div className="mt-4 flex items-center">
                     <span className="text-xs opacity-90 bg-white/20 px-2 py-1 rounded-md font-medium text-emerald-50">Total kuitansi masuk (Bulan Ini)</span>
                  </div>
                </>
              )}
            </div>
          </Link>

        </div>

        {/* DISTRIBUSI INFO */}
        {!loading && summary?.distribution && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Truck size={16} className="text-orange-500" />
              <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest">Status Distribusi</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <Link href="/surat-jalan" className="glass-panel rounded-2xl p-4 border border-slate-200 bg-white hover:shadow-md hover:-translate-y-0.5 transition-all">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">SJ Draft</p>
                <p className="text-2xl font-black text-slate-700">{summary.distribution.sj_draft}</p>
              </Link>
              <Link href="/surat-jalan" className="glass-panel rounded-2xl p-4 border border-blue-200 bg-blue-50/50 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <p className="text-xs font-bold text-blue-500 uppercase mb-1">SJ Terkirim</p>
                <p className="text-2xl font-black text-blue-700">{summary.distribution.sj_delivered}</p>
              </Link>
              <Link href="/surat-jalan" className="glass-panel rounded-2xl p-4 border border-emerald-200 bg-emerald-50/50 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <p className="text-xs font-bold text-emerald-500 uppercase mb-1">SJ Dikonfirmasi</p>
                <p className="text-2xl font-black text-emerald-700">{summary.distribution.sj_confirmed}</p>
              </Link>
              <Link href="/talangan/persetujuan" className={`glass-panel rounded-2xl p-4 border hover:shadow-md hover:-translate-y-0.5 transition-all ${summary.distribution.talangan_pending > 0 ? 'border-amber-300 bg-amber-50 animate-pulse' : 'border-slate-200 bg-white'}`}>
                <p className="text-xs font-bold text-amber-600 uppercase mb-1 flex items-center gap-1"><Banknote size={12} /> Talangan Pending</p>
                <p className={`text-2xl font-black ${summary.distribution.talangan_pending > 0 ? 'text-amber-700' : 'text-slate-400'}`}>{summary.distribution.talangan_pending}</p>
              </Link>
              <Link href="/retur/persetujuan" className={`glass-panel rounded-2xl p-4 border hover:shadow-md hover:-translate-y-0.5 transition-all ${summary.distribution.retur_pending > 0 ? 'border-rose-300 bg-rose-50 animate-pulse' : 'border-slate-200 bg-white'}`}>
                <p className="text-xs font-bold text-rose-600 uppercase mb-1 flex items-center gap-1"><PackageX size={12} /> Retur Pending</p>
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
                className="group glass-panel rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden hover:shadow-xl hover:-translate-y-1 cursor-pointer transition-all border border-slate-200 bg-white shadow-sm"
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
    </div>
  );
}
