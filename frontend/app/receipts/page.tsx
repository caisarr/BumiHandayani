"use client";

import { useState, useEffect, useMemo } from "react";
import { api } from "@/lib/axios";
import {
  Search,
  Printer,
  FileCheck,
  Calendar,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Store,
  Loader2,
} from "lucide-react";
import Link from "next/link";

// --- Tipe Data ---
type Invoice = {
  id: number;
  invoice_number: string;
  transaction_date: string;
  total_amount: number;
  status: string;
  contacts: {
    name: string;
  } | null;
};

type GroupedReceipts = {
  contactName: string;
  invoices: Invoice[];
  isExpanded: boolean;
};

// --- Format Rupiah Helper ---
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

export default function ReceiptsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // State untuk menyimpan status expanded/collapsed tiap grup
  // Kita simpan nama dapur yang sedang terbuka di sini
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      // Ambil data banyak sekaligus agar grouping efektif di client-side
      const res = await api.get("/invoices", {
        params: { limit: 2000 },
      });
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
      alert("Gagal memuat data invoice.");
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIKA UTAMA: Filter & Grouping ---
  const groupedData = useMemo(() => {
    // 1. Filter Data Berdasarkan Search
    const query = search.toLowerCase();
    const filtered = invoices.filter((item) => {
      const invoiceNo = item.invoice_number.toLowerCase();
      const contactName = item.contacts?.name.toLowerCase() || "";
      return invoiceNo.includes(query) || contactName.includes(query);
    });

    // 2. Grouping Berdasarkan Nama Kontak (Dapur)
    const groups: Record<string, Invoice[]> = {};

    filtered.forEach((inv) => {
      const name = inv.contacts?.name || "Pelanggan Umum / Tanpa Nama";
      if (!groups[name]) {
        groups[name] = [];
      }
      groups[name].push(inv);
    });

    // 3. Convert ke Array & Sort
    return Object.keys(groups)
      .sort() // Urutkan abjad nama dapur
      .map((name) => ({
        contactName: name,
        invoices: groups[name],
        totalGroupAmount: groups[name].reduce(
          (sum, inv) => sum + inv.total_amount,
          0,
        ),
      }));
  }, [invoices, search]);

  // Handler untuk Toggle Accordion Group
  const toggleGroup = (name: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [name]: !prev[name], // Toggle status (jika true jadi false, dst)
    }));
  };

  // Set default expanded saat pencarian aktif agar hasil langsung terlihat
  useEffect(() => {
    if (search) {
      const newExpandedState: Record<string, boolean> = {};
      groupedData.forEach((g) => (newExpandedState[g.contactName] = true));
      setExpandedGroups(newExpandedState);
    }
  }, [search, groupedData.length]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER PAGE */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileCheck className="text-emerald-600" />
            Cetak Kuitansi & Bukti Lunas
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Cari dan cetak bukti pembayaran resmi, dikelompokkan per Dapur.
          </p>
        </div>

        {/* SEARCH BAR */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-4 z-20">
          <div className="relative w-full">
            <Search
              className="absolute left-3 top-2.5 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Cari Nama Dapur atau Nomor Invoice..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* CONTENT LIST */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="animate-spin mb-2" size={32} />
              <p>Memuat Data...</p>
            </div>
          ) : groupedData.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
              Tidak ada data invoice ditemukan.
            </div>
          ) : (
            groupedData.map((group) => {
              // Cek apakah grup ini sedang dibuka atau ditutup
              // Default tertutup (false) kecuali ada pencarian
              const isOpen = expandedGroups[group.contactName] ?? false;

              return (
                <div
                  key={group.contactName}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all"
                >
                  {/* HEADER GROUP (ACCORDION) */}
                  <div
                    onClick={() => toggleGroup(group.contactName)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      >
                        <ChevronDown size={20} />
                      </div>
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <Store size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-slate-800">
                          {group.contactName}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          {group.invoices.length} Transaksi
                        </p>
                      </div>
                    </div>

                    <div className="text-right hidden md:block">
                      <p className="text-[10px] uppercase font-bold text-slate-400">
                        Total Nominal
                      </p>
                      <p className="font-bold text-slate-800 text-lg">
                        {formatRupiah(group.totalGroupAmount)}
                      </p>
                    </div>
                  </div>

                  {/* BODY GROUP (LIST INVOICES) */}
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/50">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <tr>
                              <th className="py-3 px-6 text-xs font-bold uppercase w-[25%]">
                                Invoice
                              </th>
                              <th className="py-3 px-6 text-xs font-bold uppercase w-[20%]">
                                Tanggal
                              </th>
                              <th className="py-3 px-6 text-xs font-bold uppercase text-right w-[25%]">
                                Nominal
                              </th>
                              <th className="py-3 px-6 text-xs font-bold uppercase text-center w-[30%]">
                                Aksi
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {group.invoices.map((item) => (
                              <tr
                                key={item.id}
                                className="hover:bg-blue-50/30 transition-colors"
                              >
                                <td className="py-3 px-6">
                                  <Link
                                    href={`/invoices/view/${item.id}`}
                                    className="font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 group w-fit"
                                  >
                                    #{item.invoice_number}
                                    <ArrowUpRight
                                      size={12}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                                    />
                                  </Link>
                                </td>
                                <td className="py-3 px-6 text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <Calendar
                                      size={14}
                                      className="text-slate-400"
                                    />
                                    {item.transaction_date}
                                  </div>
                                </td>
                                <td className="py-3 px-6 text-right font-mono font-bold text-slate-700">
                                  {formatRupiah(item.total_amount)}
                                </td>
                                <td className="py-3 px-6 text-center">
                                  <Link
                                    href={`/invoices/receipt/${item.id}`}
                                    className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm hover:shadow hover:-translate-y-0.5"
                                    title="Cetak Bukti Lunas"
                                  >
                                    <Printer size={14} />
                                    Cetak Bukti
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
