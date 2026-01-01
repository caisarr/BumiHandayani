"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/axios";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  History,
  TrendingUp,
  Wallet,
  ArrowRight,
  BookOpen,
  Book,
  CreditCard,
  Calendar,
  Loader2,
} from "lucide-react";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [omzetToday, setOmzetToday] = useState(0);
  const [unpaidTotal, setUnpaidTotal] = useState(0);
  const [isError, setIsError] = useState(false);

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

        // Anti-cache timestamp
        const timestamp = new Date().getTime();
        const res = await api.get(`/dashboard/stats?_t=${timestamp}`);
        const data = res.data;

        // Kita hanya mengambil data keuangan, data stok diabaikan
        setOmzetToday(data.omzet_today);
        setUnpaidTotal(data.unpaid_total);
      } catch (error) {
        console.error("Dashboard Error:", error);
        setIsError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Komponen Card Menu untuk mempersingkat kode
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
      className={`group relative bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${hoverClass}`}
    >
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors ${colorClass}`}
      >
        <Icon size={24} />
      </div>
      <h3 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-blue-600 transition-colors">
        {title}
      </h3>
      <p className="text-slate-500 text-sm">{desc}</p>

      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity text-slate-300">
        <ArrowRight size={20} />
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* 1. HEADER SIMPLE */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Paris rio jembut
            </h1>
            <p className="text-slate-500 mt-1">Ringkasan aktivitas.</p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
            <Calendar size={16} className="text-blue-600" />
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        {/* ERROR STATE */}
        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-8 flex items-center gap-3">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <p className="text-sm font-medium">
              Gagal memuat data statistik. Periksa koneksi backend.
            </p>
          </div>
        )}

        {/* 2. STATISTIK KEUANGAN (Hanya 2 Card Besar) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Card Omzet */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                Pendapatan Hari Ini
              </p>
              {loading ? (
                <div className="h-8 w-32 bg-slate-100 animate-pulse rounded" />
              ) : (
                <h3 className="text-3xl font-bold text-slate-900">
                  {formatRupiah(omzetToday)}
                </h3>
              )}
            </div>
            <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <TrendingUp size={28} />
            </div>
            {/* Dekorasi Background */}
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-50 rounded-full opacity-50 z-0"></div>
          </div>

          {/* Card Tagihan */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">
                Tagihan Belum Lunas
              </p>
              {loading ? (
                <div className="h-8 w-32 bg-slate-100 animate-pulse rounded" />
              ) : (
                <h3 className="text-3xl font-bold text-orange-600">
                  {formatRupiah(unpaidTotal)}
                </h3>
              )}
            </div>
            <div className="w-14 h-14 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <Wallet size={28} />
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-orange-50 rounded-full opacity-50 z-0"></div>
          </div>
        </div>

        {/* 3. MENU NAVIGASI GRID */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <LayoutDashboard size={20} className="text-slate-400" /> Menu
            Aplikasi
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* BARIS UTAMA */}
            <MenuCard
              href="/pos"
              icon={ShoppingCart}
              title="Penjualan dan Invoice"
              desc="Buat transaksi penjualan baru dan cetak invoice"
              colorClass="bg-blue-50 text-blue-600"
              hoverClass="hover:border-blue-300"
            />

            <MenuCard
              href="/products"
              icon={Package}
              title="Stok dan Gudang"
              desc="Penambahan barang baru dan Stock Opname"
              colorClass="bg-purple-50 text-purple-600"
              hoverClass="hover:border-purple-300"
            />

            <MenuCard
              href="/transactions"
              icon={History}
              title="Riwayat"
              desc="Data transaksi jual beli"
              colorClass="bg-indigo-50 text-indigo-600"
              hoverClass="hover:border-indigo-300"
            />

            <MenuCard
              href="/reports"
              icon={FileText}
              title="Laporan"
              desc="Laba rugi & Neraca"
              colorClass="bg-orange-50 text-orange-600"
              hoverClass="hover:border-orange-300"
            />

            {/* BARIS KEDUA - OPERASIONAL */}
            <MenuCard
              href="/purchases"
              icon={CreditCard}
              title="Restock (Beli)"
              desc="Input Pembelian barang yang sudah ada"
              colorClass="bg-slate-100 text-slate-600"
              hoverClass="hover:border-slate-300"
            />

            <MenuCard
              href="/ledger"
              icon={Book}
              title="Buku Besar"
              desc="Rincian mutasi per akun"
              colorClass="bg-teal-50 text-teal-600"
              hoverClass="hover:border-teal-300"
            />

            <MenuCard
              href="/general-journal"
              icon={BookOpen}
              title="Jurnal Umum Manual"
              desc="Input jurnal manual & penyesuaian"
              colorClass="bg-rose-50 text-rose-600"
              hoverClass="hover:border-rose-300"
            />
          </div>
        </div>

        {/* LOADING INDICATOR (Jika data sedang ditarik di background) */}
        {loading && (
          <div className="fixed bottom-4 right-4 bg-slate-900 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm z-50">
            <Loader2 size={16} className="animate-spin" />
            Updating data...
          </div>
        )}
      </div>
    </div>
  );
}
