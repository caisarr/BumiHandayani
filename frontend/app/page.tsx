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
import toast from "react-hot-toast"; // Pastikan install react-hot-toast jika belum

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

  // Komponen Card Menu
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
      className={`group relative bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${hoverClass} flex flex-col`}
    >
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors ${colorClass}`}
      >
        <Icon size={24} />
      </div>
      <h3 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-blue-600 transition-colors">
        {title}
      </h3>
      <p className="text-slate-500 text-sm line-clamp-2">{desc}</p>

      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity text-slate-300">
        <ArrowRight size={20} />
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Dashboard
            </h1>
            <p className="text-slate-500 mt-1">Ringkasan aktivitas hari ini.</p>
          </div>
          <div className="flex gap-3">
            {/* TOMBOL MINGGUAN */}
            <button
              onClick={handleApplyPrices}
              disabled={applying}
              className="flex items-center gap-2 text-sm font-bold text-white bg-slate-800 hover:bg-slate-900 px-4 py-2 rounded-full border border-slate-700 shadow-sm transition disabled:opacity-50"
            >
              {applying ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Terapkan Harga Minggu
            </button>

            <div className="self-start md:self-auto flex items-center gap-2 text-sm font-medium text-slate-600 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
              <Calendar size={16} className="text-blue-600" />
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
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                Total Penjualan
              </p>
              {loading ? (
                <div className="h-8 w-32 bg-slate-100 animate-pulse rounded" />
              ) : (
                <h3 className="text-3xl font-bold text-blue-600">
                  {formatRupiah(omzetToday)}
                </h3>
              )}
            </div>
            <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <DollarSign size={28} />
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-50 rounded-full opacity-50 z-0"></div>
          </div>

          {/* Card 2: Profit (Warna Hijau/Emerald) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                Profit Hari Ini
              </p>
              {loading ? (
                <div className="h-8 w-32 bg-slate-100 animate-pulse rounded" />
              ) : (
                <h3 className="text-3xl font-bold text-emerald-600">
                  {formatRupiah(profitToday)}
                </h3>
              )}
            </div>
            <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <TrendingUp size={28} />
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-50 rounded-full opacity-50 z-0"></div>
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
