"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/axios";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  History,
  TrendingUp,
  ArrowRight,
  BookOpen,
  Book,
  Calendar,
  Loader2,
  LayoutList,
  DollarSign,
  RefreshCw,
  Zap,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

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
    glowColor: "shadow-blue-500/20",
    accent: "#3b82f6",
  },
  {
    href: "/invoices/grouped",
    icon: LayoutList,
    title: "Rekap Penjualan",
    desc: "Pantau omzet & profit harian",
    gradient: "from-emerald-500 to-teal-600",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600",
    glowColor: "shadow-emerald-500/20",
    accent: "#10b981",
  },
  {
    href: "/products",
    icon: Package,
    title: "Stok & Gudang",
    desc: "Master data & Opname",
    gradient: "from-purple-500 to-violet-600",
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-600",
    glowColor: "shadow-purple-500/20",
    accent: "#8b5cf6",
  },
  {
    href: "/transactions",
    icon: History,
    title: "Riwayat Transaksi",
    desc: "Seluruh data invoice",
    gradient: "from-indigo-500 to-blue-700",
    iconBg: "bg-indigo-500/10",
    iconColor: "text-indigo-600",
    glowColor: "shadow-indigo-500/20",
    accent: "#6366f1",
  },
  {
    href: "/reports",
    icon: FileText,
    title: "Laporan Keuangan",
    desc: "Laba rugi & Neraca",
    gradient: "from-orange-500 to-amber-600",
    iconBg: "bg-orange-500/10",
    iconColor: "text-orange-600",
    glowColor: "shadow-orange-500/20",
    accent: "#f97316",
  },
  {
    href: "/ledger",
    icon: Book,
    title: "Buku Besar",
    desc: "Rincian mutasi akun",
    gradient: "from-teal-500 to-cyan-600",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-600",
    glowColor: "shadow-teal-500/20",
    accent: "#14b8a6",
  },
  {
    href: "/general-journal",
    icon: BookOpen,
    title: "Jurnal Umum",
    desc: "Input jurnal manual",
    gradient: "from-rose-500 to-pink-600",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-600",
    glowColor: "shadow-rose-500/20",
    accent: "#f43f5e",
  },
];

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [omzetToday, setOmzetToday] = useState(0);
  const [profitToday, setProfitToday] = useState(0);
  const [txCount, setTxCount] = useState(0);
  const [isError, setIsError] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsError(false);
        setLoading(true);
        const todayStr = new Date().toISOString().split("T")[0];
        const res = await api.get(`/invoices`, {
          params: { start_date: todayStr, end_date: todayStr, limit: 2000 },
        });
        const invoices = res.data;
        const totalOmzet = invoices.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0);
        const totalProfit = invoices.reduce((sum: number, inv: any) => sum + (inv.total_profit || 0), 0);
        setOmzetToday(totalOmzet);
        setProfitToday(totalProfit);
        setTxCount(invoices.length);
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

  const profitMargin = omzetToday > 0 ? ((profitToday / omzetToday) * 100) : 0;

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">

        {/* ─── HEADER ─── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 mt-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="gradient-text">Dashboard</span>
              <span className="text-sm font-semibold text-slate-400 ml-1">
                — Koperasi Trisakti
              </span>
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
              className="flex items-center gap-2 text-sm font-bold border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-all"
            >
              {applying ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              Harga Minggu
            </Button>
          </div>
        </div>

        {/* ─── ERROR BANNER ─── */}
        {isError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl mb-6 flex items-center gap-3">
            <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            <p className="text-sm font-medium">Gagal memuat data. Periksa koneksi backend.</p>
          </div>
        )}

        {/* ─── STAT CARDS ─── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Omzet Card */}
          <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-blue-500/20 bg-gradient-to-br from-blue-500 to-indigo-600 stat-card-glow md:col-span-1">
            <div className="absolute right-0 top-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <DollarSign size={18} />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">Penjualan Hari Ini</span>
              </div>
              {loading ? (
                <div className="h-9 w-36 bg-white/20 rounded-lg animate-pulse" />
              ) : (
                <p className="text-3xl md:text-4xl font-black tracking-tight">{formatRupiah(omzetToday)}</p>
              )}
              <p className="text-xs opacity-70 mt-2">{txCount} transaksi</p>
            </div>
          </div>

          {/* Profit Card */}
          <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-emerald-500/20 bg-gradient-to-br from-emerald-500 to-teal-600 stat-card-glow md:col-span-1">
            <div className="absolute right-0 top-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                  <TrendingUp size={18} />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">Profit Hari Ini</span>
              </div>
              {loading ? (
                <div className="h-9 w-36 bg-white/20 rounded-lg animate-pulse" />
              ) : (
                <p className="text-3xl md:text-4xl font-black tracking-tight">{formatRupiah(profitToday)}</p>
              )}
              <p className="text-xs opacity-70 mt-2">Margin {profitMargin.toFixed(1)}%</p>
            </div>
          </div>

          {/* Margin Visualizer */}
          <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between md:col-span-1">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Margin Keuntungan</p>
              <p className="text-2xl font-black text-slate-800">{profitMargin.toFixed(1)}<span className="text-base font-bold text-slate-400">%</span></p>
            </div>
            <div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    profitMargin > 25 ? "bg-gradient-to-r from-emerald-400 to-green-500" :
                    profitMargin > 10 ? "bg-gradient-to-r from-amber-400 to-yellow-500" :
                    "bg-gradient-to-r from-rose-400 to-red-500"
                  }`}
                  style={{ width: `${Math.min(profitMargin, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>0%</span>
                <span className={`font-bold ${profitMargin > 25 ? "text-emerald-500" : profitMargin > 10 ? "text-amber-500" : "text-rose-500"}`}>
                  {profitMargin > 25 ? "🟢 Bagus!" : profitMargin > 10 ? "🟡 Cukup" : "🔴 Rendah"}
                </span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── MENU GRID ─── */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={16} className="text-indigo-500" />
            <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest">Menu Cepat</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {menuItems.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                className="menu-card group glass-panel rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden hover:shadow-lg cursor-pointer"
              >
                {/* Gradient top border */}
                <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                
                {/* Icon */}
                <div className={`w-11 h-11 ${item.iconBg} rounded-xl flex items-center justify-center ${item.iconColor} group-hover:scale-110 transition-transform duration-300`}>
                  <item.icon size={22} />
                </div>

                {/* Text */}
                <div>
                  <h3 className="font-bold text-slate-800 text-sm leading-tight group-hover:text-indigo-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{item.desc}</p>
                </div>

                {/* Arrow */}
                <ArrowRight
                  size={14}
                  className="absolute bottom-4 right-4 text-slate-200 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all duration-300"
                />
              </Link>
            ))}
          </div>
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="fixed bottom-4 right-4 bg-slate-900/90 text-white px-4 py-2 rounded-full shadow-xl flex items-center gap-2 text-xs font-bold z-50 backdrop-blur-sm">
            <Loader2 size={14} className="animate-spin text-indigo-400" />
            Memuat data...
          </div>
        )}
      </div>
    </div>
  );
}
