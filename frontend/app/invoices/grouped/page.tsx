"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutList,
  ChevronDown,
  ChevronRight,
  FileText,
  Loader2,
} from "lucide-react";

// Helper format Rupiah
const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

interface Invoice {
  id: number;
  invoice_number: string;
  transaction_date: string;
  total_amount: number;
  contacts?: {
    name: string;
  };
}

interface GroupedData {
  contactName: string;
  invoices: Invoice[];
  totalAmount: number;
  isExpanded: boolean;
}

export default function GroupedInvoicesPage() {
  const [groups, setGroups] = useState<GroupedData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const res = await api.get(`/invoices?limit=1000&_t=${timestamp}`);
      const data: Invoice[] = res.data;

      // Logic Pengelompokan (Grouping)
      const groupedMap: { [key: string]: Invoice[] } = {};

      data.forEach((inv) => {
        const name = inv.contacts?.name || "Umum / Tanpa Nama";
        if (!groupedMap[name]) {
          groupedMap[name] = [];
        }
        groupedMap[name].push(inv);
      });

      const groupArray: GroupedData[] = Object.keys(groupedMap).map((key) => {
        const invoices = groupedMap[key];
        const totalAmount = invoices.reduce(
          (sum, inv) => sum + inv.total_amount,
          0
        );

        return {
          contactName: key,
          invoices: invoices,
          totalAmount,
          isExpanded: false,
        };
      });

      // Sortir berdasarkan Total Transaksi Terbesar
      groupArray.sort((a, b) => b.totalAmount - a.totalAmount);

      setGroups(groupArray);
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleGroup = (index: number) => {
    setGroups((prev) =>
      prev.map((g, i) =>
        i === index ? { ...g, isExpanded: !g.isExpanded } : g
      )
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-400">
        <Loader2 className="animate-spin mb-2" size={40} />
        <p>Sedang mengelompokkan data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/transactions"
            className="bg-white p-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition text-slate-500"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <LayoutList className="text-blue-600" /> Rekap Invoice per Dapur
            </h1>
            <p className="text-slate-500 text-sm">
              Monitoring total transaksi dikelompokkan berdasarkan penerima.
            </p>
          </div>
        </div>

        {/* List Groups */}
        <div className="space-y-4">
          {groups.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-slate-200 text-slate-400">
              Belum ada data transaksi.
            </div>
          ) : (
            groups.map((group, index) => (
              <div
                key={group.contactName}
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300"
              >
                {/* Header Card (Klik untuk Expand) */}
                <div
                  onClick={() => toggleGroup(index)}
                  className="p-5 cursor-pointer hover:bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <button className="text-slate-400">
                      {group.isExpanded ? (
                        <ChevronDown size={20} />
                      ) : (
                        <ChevronRight size={20} />
                      )}
                    </button>
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">
                        {group.contactName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {group.invoices.length} Invoice
                      </p>
                    </div>
                  </div>

                  {/* Summary Angka (HANYA TOTAL) */}
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-400">
                      Total
                    </p>
                    <p className="font-black text-xl text-blue-600">
                      {formatRupiah(group.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Body (List Invoice) - Muncul jika expanded */}
                {group.isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                    <table className="w-full text-sm text-left">
                      <thead className="text-slate-400 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="pb-2 pl-2">No. Invoice</th>
                          <th className="pb-2">Tanggal</th>
                          <th className="pb-2 text-right">Nominal</th>
                          <th className="pb-2 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {group.invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-100">
                            <td className="py-3 pl-2 font-medium text-blue-600">
                              <Link href={`/invoices/view/${inv.id}`}>
                                {inv.invoice_number}
                              </Link>
                            </td>
                            <td className="py-3 text-slate-600">
                              {inv.transaction_date}
                            </td>
                            <td className="py-3 text-right font-mono text-slate-700">
                              {formatRupiah(inv.total_amount)}
                            </td>
                            <td className="py-3 text-center">
                              <Link
                                href={`/invoices/view/${inv.id}`}
                                className="text-slate-400 hover:text-blue-600 inline-block p-1"
                                title="Lihat Detail"
                              >
                                <FileText size={16} />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
