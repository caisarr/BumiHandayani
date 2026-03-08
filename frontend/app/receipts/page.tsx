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
  Store,
  Loader2,
  Plus,
  Trash2,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Format Rupiah Helper
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

export default function ReceiptsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"auto" | "manual">("auto");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Data State
  const [invoices, setInvoices] = useState<any[]>([]); // Data Otomatis
  const [manualReceipts, setManualReceipts] = useState<any[]>([]); // Data Manual

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "auto") {
        const res = await api.get("/invoices", { params: { limit: 2000 } });
        setInvoices(res.data);
      } else {
        const res = await api.get("/manual-receipts");
        setManualReceipts(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteManual = async (id: number) => {
    if (!confirm("Hapus kuitansi manual ini?")) return;
    try {
      await api.delete(`/manual-receipts/${id}`);
      fetchData(); // Refresh
    } catch (err) {
      alert("Gagal menghapus.");
    }
  };

  // --- LOGIC GROUPING (KHUSUS AUTO) ---
  const groupedAutoData = useMemo(() => {
    const query = search.toLowerCase();
    const filtered = invoices.filter((item) => {
      const no = item.invoice_number.toLowerCase();
      const name = item.contacts?.name.toLowerCase() || "";
      return no.includes(query) || name.includes(query);
    });

    const groups: Record<string, any[]> = {};
    filtered.forEach((inv) => {
      const name = inv.contacts?.name || "Umum";
      if (!groups[name]) groups[name] = [];
      groups[name].push(inv);
    });

    return Object.keys(groups)
      .sort()
      .map((name) => ({
        contactName: name,
        invoices: groups[name],
        totalGroupAmount: groups[name].reduce(
          (sum: number, inv: any) => sum + inv.total_amount,
          0,
        ),
      }));
  }, [invoices, search]);

  // --- LOGIC FILTER (KHUSUS MANUAL) ---
  const filteredManualData = manualReceipts.filter((item) => {
    const query = search.toLowerCase();
    return (
      item.receipt_number.toLowerCase().includes(query) ||
      item.received_from.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <FileCheck className="text-emerald-600" />
              Daftar Kuitansi
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Kelola bukti pembayaran (Invoice & Manual).
            </p>
          </div>

          {/* TOMBOL BUAT MANUAL */}
          <Link
            href="/receipts/create"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 shadow-lg transition-all"
          >
            <Plus size={18} /> Buat Kuitansi Yayasan
          </Link>
        </div>

        {/* TABS & SEARCH */}
        <div className="glass-panel p-3 rounded-2xl shadow-sm border border-slate-200 sticky top-4 z-20">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Tab Switcher */}
            <div className="bg-slate-100/50 p-1 rounded-xl flex shrink-0">
              <button
                onClick={() => setActiveTab("auto")}
                className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${
                  activeTab === "auto"
                    ? "bg-white text-emerald-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Penjualan
              </button>
              <button
                onClick={() => setActiveTab("manual")}
                className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${
                  activeTab === "manual"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Yayasan
              </button>
            </div>

            {/* Search */}
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-2.5 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder={
                  activeTab === "auto"
                    ? "Cari Dapur / Invoice..."
                    : "Cari No Kuitansi / Nama..."
                }
                className="w-full pl-10 pr-4 py-2 bg-transparent border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* CONTENT AREA */}
        {loading ? (
          <div className="flex justify-center py-20 text-slate-400">
            <Loader2 className="animate-spin" size={32} />
          </div>
        ) : (
          <>
            {/* --- VIEW 1: OTOMATIS (GROUPED) --- */}
            {activeTab === "auto" && (
              <div className="space-y-4">
                {groupedAutoData.map((group) => {
                  const isOpen = expandedGroups[group.contactName] || !!search;
                  return (
                    <div
                      key={group.contactName}
                      className="glass-panel rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
                    >
                      <div
                        onClick={() =>
                          setExpandedGroups((prev) => ({
                            ...prev,
                            [group.contactName]: !prev[group.contactName],
                          }))
                        }
                        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          <ChevronDown
                            size={20}
                            className={`text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                          />
                          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                            <Store size={20} />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800">
                              {group.contactName}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {group.invoices.length} Transaksi
                            </p>
                          </div>
                        </div>
                        <div className="text-right hidden md:block">
                          <p className="text-[10px] uppercase font-bold text-slate-400">
                            Total
                          </p>
                          <p className="font-bold text-slate-800">
                            {formatRupiah(group.totalGroupAmount)}
                          </p>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="border-t border-slate-100">
                          <table className="w-full text-left text-sm">
                            <tbody className="divide-y divide-slate-100">
                              {group.invoices.map((inv: any) => (
                                <tr key={inv.id} className="hover:bg-slate-50">
                                  <td className="p-4 font-bold text-emerald-600">
                                    #{inv.invoice_number}
                                  </td>
                                  <td className="p-4 text-slate-600">
                                    {inv.transaction_date}
                                  </td>
                                  <td className="p-4 text-right font-mono font-bold">
                                    {formatRupiah(inv.total_amount)}
                                  </td>
                                  <td className="p-4 text-center">
                                    <Link
                                      href={`/invoices/receipt/${inv.id}`}
                                      className="inline-flex items-center gap-2 bg-slate-800 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-black"
                                    >
                                      <Printer size={14} /> Cetak
                                    </Link>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* --- VIEW 2: MANUAL (TABLE) --- */}
            {activeTab === "manual" && (
              <div className="glass-panel rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/50 border-b border-slate-200/60 text-slate-500 uppercase text-xs font-bold">
                    <tr>
                      <th className="p-4">No. Kuitansi</th>
                      <th className="p-4">Tanggal</th>
                      <th className="p-4">Diterima Dari</th>
                      <th className="p-4">Keterangan</th>
                      <th className="p-4 text-right">Nominal</th>
                      <th className="p-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredManualData.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-slate-400"
                        >
                          Belum ada kuitansi manual.
                        </td>
                      </tr>
                    ) : (
                      filteredManualData.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-4 font-bold text-blue-600">
                            {item.receipt_number}
                          </td>
                          <td className="p-4 text-slate-600">
                            {item.transaction_date}
                          </td>
                          <td className="p-4 font-medium">
                            {item.received_from}
                          </td>
                          <td className="p-4 text-slate-500 truncate max-w-[200px]">
                            {item.description}
                          </td>
                          <td className="p-4 text-right font-mono font-bold text-slate-800">
                            {formatRupiah(item.amount)}
                          </td>
                          <td className="p-4 flex justify-center gap-2">
                            <Link
                              href={`/receipts/manual/${item.id}`}
                              className="p-2 bg-slate-100 text-slate-600 rounded hover:bg-blue-50 hover:text-blue-600 transition"
                              title="Cetak"
                            >
                              <Printer size={16} />
                            </Link>
                            <button
                              onClick={() => handleDeleteManual(item.id)}
                              className="p-2 bg-slate-100 text-slate-600 rounded hover:bg-rose-50 hover:text-rose-600 transition"
                              title="Hapus"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
