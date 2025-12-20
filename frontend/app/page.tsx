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
  AlertTriangle,
  Wallet,
  ArrowRight,
  BookOpen, // <--- Icon baru untuk Jurnal
} from "lucide-react";

// --- Tipe Data Sederhana ---
type Product = {
  id: number;
  name: string;
  stock: number;
};

type Invoice = {
  id: number;
  total_amount: number;
  status: string;
  transaction_date: string;
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);

  // State Statistik
  const [omzetToday, setOmzetToday] = useState(0);
  const [unpaidTotal, setUnpaidTotal] = useState(0);
  const [lowStockItems, setLowStockItems] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [isError, setIsError] = useState(false);

  // Helper Format Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  };

  // --- Fetch Data untuk Dashboard ---
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsError(false);
        // 1. Ambil Data Produk
        const resProducts = await api.get("/products");
        const products: Product[] = resProducts.data;

        setTotalProducts(products.length);
        // Filter produk yang stoknya <= 5
        setLowStockItems(products.filter((p) => p.stock <= 5));

        // 2. Ambil Data Invoice
        const resInvoices = await api.get("/invoices");
        const invoices: Invoice[] = resInvoices.data;

        // Hitung Omzet Hari Ini
        const todayStr = new Date().toISOString().split("T")[0];
        const todaySales = invoices
          .filter((inv) => inv.transaction_date === todayStr)
          .reduce((sum, inv) => sum + inv.total_amount, 0);
        setOmzetToday(todaySales);

        // Hitung Total Piutang (Unpaid)
        const pending = invoices
          .filter((inv) => inv.status === "Unpaid")
          .reduce((sum, inv) => sum + inv.total_amount, 0);
        setUnpaidTotal(pending);
      } catch (error) {
        console.error("Gagal memuat data dashboard:", error);
        setIsError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      {/* --- HERO SECTION --- */}
      <div className="bg-blue-900 text-white pb-24 pt-12 px-8 rounded-b-[3rem] shadow-xl">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <LayoutDashboard size={32} /> Dashboard Koperasi
            </h1>
            <p className="text-blue-200 mt-2 text-lg">
              Selamat datang, Admin. Berikut ringkasan bisnis hari ini.
            </p>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-sm opacity-70 uppercase tracking-widest font-bold">
              Tanggal Hari Ini
            </p>
            <p className="text-2xl font-bold">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 -mt-16">
        {isError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 text-center">
            <strong>Gagal Memuat Data!</strong> Pastikan server backend berjalan
            (port 8000).
          </div>
        )}

        {/* --- STATS CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex items-center gap-4 hover:scale-105 transition-transform duration-300">
            <div className="bg-green-100 p-4 rounded-full text-green-600">
              <TrendingUp size={32} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase">
                Omzet Hari Ini
              </p>
              {loading ? (
                <div className="h-6 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
              ) : (
                <h3 className="text-2xl font-bold text-gray-800">
                  {formatRupiah(omzetToday)}
                </h3>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex items-center gap-4 hover:scale-105 transition-transform duration-300">
            <div className="bg-orange-100 p-4 rounded-full text-orange-600">
              <Wallet size={32} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase">
                Tagihan Belum Lunas
              </p>
              {loading ? (
                <div className="h-6 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
              ) : (
                <h3 className="text-2xl font-bold text-orange-600">
                  {formatRupiah(unpaidTotal)}
                </h3>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex items-center gap-4 hover:scale-105 transition-transform duration-300">
            <div className="bg-blue-100 p-4 rounded-full text-blue-600">
              <Package size={32} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-bold uppercase">
                Total Item Produk
              </p>
              {loading ? (
                <div className="h-6 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
              ) : (
                <h3 className="text-2xl font-bold text-gray-800">
                  {totalProducts} Item
                </h3>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* --- LEFT COLUMN: MENU NAVIGASI --- */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <LayoutDashboard size={20} className="text-blue-600" /> Menu Utama
            </h2>

            <div className="grid grid-cols-2 gap-4">
              {/* TOMBOL KASIR (POS) */}
              <Link
                href="/pos"
                className="bg-white p-6 rounded-xl shadow border border-gray-100 hover:shadow-lg hover:border-blue-300 transition group flex flex-col items-center justify-center text-center gap-3 py-8"
              >
                <div className="bg-blue-50 p-4 rounded-full text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
                  <ShoppingCart size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-700">
                    Kasir / Jualan
                  </h3>
                  <p className="text-xs text-gray-500">
                    Buat transaksi penjualan baru
                  </p>
                </div>
              </Link>

              {/* TOMBOL GUDANG */}
              <Link
                href="/products"
                className="bg-white p-6 rounded-xl shadow border border-gray-100 hover:shadow-lg hover:border-purple-300 transition group flex flex-col items-center justify-center text-center gap-3 py-8"
              >
                <div className="bg-purple-50 p-4 rounded-full text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition">
                  <Package size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-700">
                    Gudang & Stok
                  </h3>
                  <p className="text-xs text-gray-500">
                    Kelola master data barang
                  </p>
                </div>
              </Link>

              {/* TOMBOL RIWAYAT */}
              <Link
                href="/transactions"
                className="bg-white p-6 rounded-xl shadow border border-gray-100 hover:shadow-lg hover:border-green-300 transition group flex flex-col items-center justify-center text-center gap-3 py-8"
              >
                <div className="bg-green-50 p-4 rounded-full text-green-600 group-hover:bg-green-600 group-hover:text-white transition">
                  <History size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-700">
                    Riwayat Transaksi
                  </h3>
                  <p className="text-xs text-gray-500">
                    Lihat data penjualan & pembelian
                  </p>
                </div>
              </Link>

              {/* TOMBOL LAPORAN */}
              <Link
                href="/reports"
                className="bg-white p-6 rounded-xl shadow border border-gray-100 hover:shadow-lg hover:border-orange-300 transition group flex flex-col items-center justify-center text-center gap-3 py-8"
              >
                <div className="bg-orange-50 p-4 rounded-full text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition">
                  <FileText size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-700">
                    Laporan Keuangan
                  </h3>
                  <p className="text-xs text-gray-500">
                    Unduh Laba Rugi & Neraca
                  </p>
                </div>
              </Link>
            </div>

            {/* Tombol Restock (Pembelian) */}
            <Link
              href="/purchases"
              className="mt-4 block bg-white p-4 rounded-xl shadow border border-gray-100 hover:bg-gray-50 transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-100 p-2 rounded-lg text-gray-600">
                  <ShoppingCart size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-700">
                    Restock Barang (Pembelian)
                  </h3>
                  <p className="text-xs text-gray-500">
                    Input barang masuk dari supplier
                  </p>
                </div>
              </div>
              <ArrowRight size={20} className="text-gray-400" />
            </Link>

            {/* === TOMBOL BARU: JURNAL UMUM MANUAL === */}
            <Link
              href="/general-journal"
              className="mt-3 block bg-white p-4 rounded-xl shadow border border-gray-100 hover:bg-gray-50 transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-700">
                    Jurnal Umum Manual
                  </h3>
                  <p className="text-xs text-gray-500">
                    Input beban operasional, modal, dan penyesuaian
                  </p>
                </div>
              </div>
              <ArrowRight size={20} className="text-gray-400" />
            </Link>
          </div>

          {/* --- RIGHT COLUMN: WARNING STOK --- */}
          <div>
            <div className="bg-white rounded-xl shadow-lg border border-red-100 overflow-hidden">
              <div className="bg-red-50 p-4 border-b border-red-100 flex items-center gap-2">
                <AlertTriangle size={20} className="text-red-600" />
                <h3 className="font-bold text-red-800">
                  Peringatan Stok Menipis
                </h3>
              </div>

              <div className="p-0">
                {loading ? (
                  <div className="p-6 text-center text-sm text-gray-400">
                    Memeriksa stok...
                  </div>
                ) : lowStockItems.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="inline-block p-3 bg-green-100 rounded-full text-green-600 mb-2">
                      <Package size={24} />
                    </div>
                    <p className="text-sm text-gray-500">
                      Aman! Semua stok mencukupi.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-[400px] overflow-y-auto">
                    {lowStockItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 border-b last:border-0 hover:bg-red-50 transition flex justify-between items-center"
                      >
                        <div>
                          <p className="font-bold text-gray-800">{item.name}</p>
                          <p className="text-xs text-red-500 font-semibold">
                            Segera Restock!
                          </p>
                        </div>
                        <div className="bg-red-100 text-red-700 px-3 py-1 rounded-lg font-bold text-sm">
                          Sisa: {item.stock}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {lowStockItems.length > 0 && (
                <div className="p-3 bg-gray-50 text-center border-t">
                  <Link
                    href="/purchases"
                    className="text-sm text-blue-600 font-bold hover:underline"
                  >
                    Lakukan Pembelian &rarr;
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
