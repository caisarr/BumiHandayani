"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/axios";
import { supabase } from "@/lib/supabase"; // Import Supabase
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
  RefreshCw, // Icon baru
} from "lucide-react";
import { toast } from "sonner"; // Pastikan install react-hot-toast jika belum
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [omzetToday, setOmzetToday] = useState(0);
  const [profitToday, setProfitToday] = useState(0);
  const [isError, setIsError] = useState(false);
  const [applying, setApplying] = useState(false);

  // Helper Format Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsError(false);
        setLoading(true);

        const timestamp = new Date().getTime();
        const todayStr = new Date().toISOString().split("T")[0];

        const res = await api.get(`/invoices`, {
          params: {
            start_date: todayStr,
            end_date: todayStr,
            limit: 2000,
            _t: timestamp,
          },
        });

        const invoices = res.data;

        const totalOmzet = invoices.reduce(
          (sum: number, inv: any) => sum + (inv.total_amount || 0),
          0,
        );
        const totalProfit = invoices.reduce(
          (sum: number, inv: any) => sum + (inv.total_profit || 0),
          0,
        );

        setOmzetToday(totalOmzet);
        setProfitToday(totalProfit);
      } catch (error) {
        console.error("Dashboard Error:", error);
        setIsError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // --- LOGIC HARGA MINGGUAN ---
  const handleApplyPrices = async () => {
    const isConfirmed = confirm(
      "Apakah hari ini HARI MINGGU?\n\nAksi ini akan memindahkan 'Harga Minggu Depan' menjadi harga aktif di kasir. Lanjutkan?",
    );
    if (!isConfirmed) return;

    setApplying(true);
    try {
      // Panggil RPC Supabase
      const { error } = await supabase.rpc("apply_future_prices");

      if (error) throw error;

      toast.success("Sukses! Harga baru sudah aktif di kasir.");
      window.location.reload(); // Refresh halaman
    } catch (error: any) {
      console.error(error);
      toast.error("Gagal update harga: " + error.message);
    } finally {
      setApplying(false);
    }
  };

  const MenuCard = ({
    href,
    icon: Icon,
    title,
    desc,
    colorClass,
    hoverClass,
  }: any) => (
    <Link
      href={href}
      className={`group relative glass-panel p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-200/50 flex flex-col overflow-hidden`}
    >
      {/* Subtle Background Glow */}
      <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 blur-3xl transition-opacity group-hover:opacity-20 ${colorClass.split(' ')[0]}`}></div>
      
      <div
        className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${colorClass}`}
      >
        <Icon size={28} />
      </div>
      <h3 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-blue-600 transition-colors relative z-10">
        {title}
      </h3>
      <p className="text-slate-500 text-sm line-clamp-2 relative z-10">{desc}</p>

      <div className="absolute top-6 right-6 opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-slate-300 group-hover:text-blue-600">
        <ArrowRight size={20} />
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 mt-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              Dashboard
            </h1>
            <p className="text-slate-500 mt-2 text-base">Ringkasan aktivitas dan operasional hari ini.</p>
          </div>
          <div className="flex gap-3">
            {/* TOMBOL MINGGUAN */}
            <Button
              onClick={handleApplyPrices}
              disabled={applying}
              className="flex items-center gap-2 text-sm font-bold text-white bg-slate-800 hover:bg-slate-900 px-5 rounded-full shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50"
            >
              {applying ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <RefreshCw size={18} />
              )}
              Terapkan Harga Minggu
            </Button>

            <div className="self-start md:self-auto flex items-center gap-2 text-sm font-medium text-slate-600 glass-panel px-5 py-2.5 rounded-full shadow-sm">
              <Calendar size={18} className="text-blue-600" />
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>

        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-8 flex items-center gap-3">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <p className="text-sm font-medium">
              Gagal memuat data statistik. Periksa koneksi backend.
            </p>
          </div>
        )}

        {/* STATISTIK: TOTAL PENJUALAN & PROFIT (Sesuai Page Rekap) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Card 1: Total Penjualan (Warna Biru) */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl flex items-center justify-between relative overflow-hidden group hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300">
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                Total Penjualan
              </p>
              {loading ? (
                <div className="h-10 w-40 bg-slate-100 animate-pulse rounded" />
              ) : (
                <h3 className="text-4xl font-extrabold text-blue-600 tracking-tight">
                  {formatRupiah(omzetToday)}
                </h3>
              )}
            </div>
            <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform duration-300 relative z-10">
              <DollarSign size={32} />
            </div>
            {/* Decors */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-400/10 blur-3xl rounded-full z-0 group-hover:bg-blue-400/20 transition-colors duration-500"></div>
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-blue-300/10 blur-2xl rounded-full z-0"></div>
          </div>

          {/* Card 2: Profit (Warna Hijau/Emerald) */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl flex items-center justify-between relative overflow-hidden group hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300">
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                Profit Hari Ini
              </p>
              {loading ? (
                <div className="h-10 w-40 bg-slate-100 animate-pulse rounded" />
              ) : (
                <h3 className="text-4xl font-extrabold text-emerald-600 tracking-tight">
                  {formatRupiah(profitToday)}
                </h3>
              )}
            </div>
            <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm group-hover:scale-110 transition-transform duration-300 relative z-10">
              <TrendingUp size={32} />
            </div>
            {/* Decors */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-400/10 blur-3xl rounded-full z-0 group-hover:bg-emerald-400/20 transition-colors duration-500"></div>
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-emerald-300/10 blur-2xl rounded-full z-0"></div>
          </div>
        </div>

        {/* MENU NAVIGASI GRID */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <LayoutDashboard size={20} className="text-slate-400" /> Menu
            Aplikasi
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MenuCard
              href="/pos"
              icon={ShoppingCart}
              title="Penjualan & Invoice"
              desc="Input transaksi baru"
              colorClass="bg-blue-50 text-blue-600"
              hoverClass="hover:border-blue-300"
            />

            <MenuCard
              href="/invoices/grouped"
              icon={LayoutList} // Icon diganti sesuai Rekap
              title="Rekap Penjualan" // GANTIKAN RESTOCK
              desc="Pantau omzet & profit harian"
              colorClass="bg-emerald-50 text-emerald-600"
              hoverClass="hover:border-emerald-300"
            />

            <MenuCard
              href="/products"
              icon={Package}
              title="Stok & Gudang"
              desc="Master data & Opname"
              colorClass="bg-purple-50 text-purple-600"
              hoverClass="hover:border-purple-300"
            />

            <MenuCard
              href="/transactions"
              icon={History}
              title="Riwayat Transaksi"
              desc="Data semua invoice"
              colorClass="bg-indigo-50 text-indigo-600"
              hoverClass="hover:border-indigo-300"
            />

            {/* Baris Kedua */}

            <MenuCard
              href="/reports"
              icon={FileText}
              title="Laporan Keuangan"
              desc="Laba rugi & Neraca"
              colorClass="bg-orange-50 text-orange-600"
              hoverClass="hover:border-orange-300"
            />

            <MenuCard
              href="/ledger"
              icon={Book}
              title="Buku Besar"
              desc="Rincian mutasi akun"
              colorClass="bg-teal-50 text-teal-600"
              hoverClass="hover:border-teal-300"
            />

            <MenuCard
              href="/general-journal"
              icon={BookOpen}
              title="Jurnal Umum"
              desc="Input jurnal manual"
              colorClass="bg-rose-50 text-rose-600"
              hoverClass="hover:border-rose-300"
            />
          </div>
        </div>

        {loading && (
          <div className="fixed bottom-4 right-4 bg-slate-900 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
            <Loader2 size={16} className="animate-spin" />
            Updating...
          </div>
        )}
      </div>
    </div>
  );
}
