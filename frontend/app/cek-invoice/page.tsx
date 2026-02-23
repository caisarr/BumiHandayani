"use client";

import React, { useState } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Loader2,
  FileText,
  Wallet,
  PackageOpen,
  XCircle,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

export default function CekInvoicePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchedAmount, setSearchedAmount] = useState(0); // Menyimpan angka murni yang dicari

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    // Hapus titik/koma, pastikan hanya angka yang dicari
    const cleanQuery = searchQuery.replace(/\D/g, "");
    if (!cleanQuery)
      return toast.error("Masukkan angka nominal terlebih dahulu!");

    const amount = Number(cleanQuery);
    setSearchedAmount(amount);

    setLoading(true);
    setHasSearched(true);
    setResults([]);

    try {
      const res = await api.get(`/invoices`, { params: { limit: 10000 } });
      const invoices = res.data;

      // 1. Cari yang nominalnya SAMA PERSIS
      let found = invoices.filter(
        (inv: any) => Number(inv.total_amount) === amount,
      );

      // 2. LOGIKA BARU: Jika tidak ada, cari yang SELISIHNYA MAKSIMAL Rp 6.500 (Biaya Admin)
      if (found.length === 0) {
        found = invoices.filter((inv: any) => {
          const diff = Math.abs(Number(inv.total_amount) - amount);
          return diff > 0 && diff <= 6500;
        });
      }

      // 3. Fallback: Cari yang mengandung teks angka tersebut
      if (found.length === 0) {
        found = invoices.filter((inv: any) =>
          String(inv.total_amount).includes(cleanQuery),
        );
      }

      if (found.length > 0) {
        setResults(found);
      } else {
        toast.error("Invoice tidak ditemukan.");
      }
    } catch (error) {
      toast.error("Gagal terhubung ke database.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, "");
    setSearchQuery(rawValue);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center py-10 md:py-16 px-4 font-sans text-slate-900">
      <div className="w-full max-w-xl">
        {/* TOMBOL KEMBALI */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 font-medium text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Kembali ke Dashboard
        </Link>

        {/* KARTU UTAMA */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* HEADER */}
          <div className="px-6 py-6 border-b border-slate-100">
            <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Search size={20} className="text-blue-600" /> Pelacakan Nominal
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Sistem memaklumi selisih biaya admin bank hingga Rp 6.500 secara
              otomatis.
            </p>
          </div>

          <div className="p-6">
            {/* FORM PENCARIAN */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-base">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={
                    searchQuery
                      ? Number(searchQuery).toLocaleString("id-ID")
                      : ""
                  }
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-lg font-semibold text-slate-800 outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-300"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={loading || !searchQuery}
                className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center min-w-[100px]"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  "Cari Nota"
                )}
              </button>
            </form>

            {/* AREA HASIL */}
            <div className="mt-8 min-h-[150px] flex flex-col justify-start">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                  <Loader2
                    size={28}
                    className="animate-spin mb-3 text-blue-500"
                  />
                  <p className="text-sm font-medium">Mencari data...</p>
                </div>
              ) : results.length > 0 ? (
                <div className="animate-in fade-in duration-300 space-y-4">
                  {results.length > 1 && (
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Ditemukan {results.length} hasil:
                    </p>
                  )}

                  {results.map((result) => {
                    // Hitung selisih untuk notifikasi
                    const diff = Math.abs(
                      Number(result.total_amount) - searchedAmount,
                    );
                    const isAdminFee = diff > 0 && diff <= 6500;

                    return (
                      <Link
                        key={result.id}
                        href={`/invoices/view/${result.id}`}
                        className="block bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md hover:ring-2 hover:ring-blue-500/10 rounded-xl p-4 transition-all group relative overflow-hidden"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-blue-600 text-sm group-hover:underline">
                                {result.invoice_number}
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                • {result.transaction_date}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-slate-700">
                              {result.contacts?.name || "Pelanggan Umum"}
                            </p>
                          </div>
                          <div className="text-right">
                            <h3 className="text-lg font-bold text-slate-900">
                              {formatRupiah(result.total_amount)}
                            </h3>
                          </div>
                        </div>

                        {/* NOTIFIKASI SELISIH ADMIN (Hanya Muncul Jika Ada Selisih) */}
                        {isAdminFee && (
                          <div className="bg-amber-50 text-amber-700 text-[10px] font-bold px-3 py-1.5 rounded-lg mb-3 flex items-center gap-1.5 w-max border border-amber-100">
                            <AlertCircle size={12} /> Terdeteksi Potongan Admin:
                            Rp {diff.toLocaleString("id-ID")}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                          <div>
                            {result.invoice_category === "OPERASIONAL" ? (
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded w-max">
                                <Wallet size={12} /> OPERASIONAL
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded w-max">
                                <PackageOpen size={12} /> BAHAN BAKU
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-slate-400 group-hover:text-blue-600 transition-colors flex items-center gap-1">
                            Lihat Detail{" "}
                            <ArrowLeft size={14} className="rotate-180" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : hasSearched ? (
                <div className="text-center text-slate-500 py-8 animate-in fade-in">
                  <XCircle size={32} className="mx-auto mb-3 text-rose-200" />
                  <p className="text-sm font-medium text-slate-700">
                    Tidak ada nota yang cocok.
                  </p>
                </div>
              ) : (
                <div className="text-center py-8 opacity-50 flex flex-col items-center justify-center">
                  <FileText size={32} className="text-slate-300 mb-2" />
                  <p className="text-xs font-medium text-slate-400">
                    Hasil pencarian akan muncul di sini
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
