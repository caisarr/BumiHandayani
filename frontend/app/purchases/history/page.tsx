"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { ArrowLeft, Search, Truck, Loader2, Package } from "lucide-react";

type PurchaseItem = {
  id: number;
  product_id: number;
  quantity: number;
  cost: number;
  subtotal: number;
};

type Purchase = {
  id: number;
  purchase_number: string;
  transaction_date: string;
  total_amount: number;
  purchase_items: PurchaseItem[];
};

export default function PurchaseHistoryPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPurchases = async () => {
    setLoading(true);
    try {
      const res = await api.get("/purchases");
      setPurchases(res.data || []);
    } catch (err) {
      console.error("Gagal memuat riwayat pembelian:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const filteredPurchases = purchases.filter((p) =>
    p.purchase_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-transparent p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Truck className="text-violet-600" size={24} /> Riwayat Pembelian
            </h1>
            <p className="text-slate-500 text-sm">
              Rekam jejak seluruh barang masuk dan restock
            </p>
          </div>
        </div>

        <div className="glass-panel shadow-sm rounded-3xl border border-slate-200 overflow-hidden bg-white">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
            <div className="relative w-full sm:w-96">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Cari No. Pembelian..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Link
              href="/purchases"
              className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-xl font-bold transition flex items-center gap-2 text-sm shadow-md shadow-violet-200"
            >
              + Buat Pembelian Baru
            </Link>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 flex justify-center text-slate-400">
                <Loader2 className="animate-spin" size={32} />
              </div>
            ) : filteredPurchases.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                Data pembelian kosong atau tidak ditemukan.
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-bold text-slate-500 uppercase">
                    <th className="p-4">Tanggal</th>
                    <th className="p-4">No. Ref</th>
                    <th className="p-4">Item & Rincian</th>
                    <th className="p-4 text-right">Total Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPurchases.map((purchase) => (
                    <tr
                      key={purchase.id}
                      className="hover:bg-slate-50/80 transition align-top"
                    >
                      <td className="p-4 font-medium text-sm text-slate-600">
                        {new Date(purchase.transaction_date).toLocaleDateString(
                          "id-ID",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>
                      <td className="p-4 font-bold text-slate-800 text-sm">
                        {purchase.purchase_number}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-2">
                          {purchase.purchase_items?.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-2 text-sm bg-white border border-slate-100 p-2 rounded-lg shadow-sm"
                            >
                              <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                                <Package size={14} />
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-slate-700 text-xs">
                                  Produk ID: {item.product_id}
                                </p>
                                <p className="text-slate-500 text-[10px]">
                                  {item.quantity} unit x Rp{" "}
                                  {item.cost.toLocaleString()}
                                </p>
                              </div>
                              <div className="font-mono text-xs font-bold text-slate-700">
                                Rp {item.subtotal.toLocaleString()}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <span className="font-bold text-lg text-slate-900 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg">
                          Rp {purchase.total_amount?.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
