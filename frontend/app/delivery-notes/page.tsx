"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import { Eye, Truck, Search } from "lucide-react";

// Tipe Data Ringkas
type DeliveryList = {
  id: number;
  invoice_number: string;
  transaction_date: string;
  contacts: { name: string; address?: string } | null;
  // Kita tidak butuh total_amount disini
};

export default function DeliveryNoteListPage() {
  const [data, setData] = useState<DeliveryList[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Kita tetap mengambil data dari endpoint /invoices karena datanya sama
    const fetchData = async () => {
      try {
        const res = await api.get("/invoices?limit=100");
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter sederhana
  const filtered = data.filter(
    (item) =>
      item.contacts?.name.toLowerCase().includes(search.toLowerCase()) ||
      item.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 min-h-screen bg-transparent">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Truck className="text-blue-600" /> Riwayat Surat Jalan
          </h1>
          <p className="text-slate-500 text-sm">
            Daftar pengiriman barang berdasarkan Invoice yang aktif.
          </p>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="glass-panel p-4 rounded-2xl shadow-sm border border-slate-200 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Cari Nomor Invoice atau Nama Pelanggan..."
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-transparent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="glass-panel shadow-lg rounded-3xl overflow-hidden border border-slate-200">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-200/60">
            <tr>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">
                No. Ref (Inv)
              </th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">
                Tanggal Kirim
              </th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">
                Tujuan Pengiriman
              </th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-500">
                  Memuat data...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-red-500">
                  Data tidak ditemukan
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="p-4 font-mono text-sm font-bold text-blue-600">
                    {item.invoice_number}
                  </td>
                  <td className="p-4 text-sm text-slate-700">
                    {item.transaction_date}
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-800 text-sm">
                      {item.contacts?.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate max-w-[250px]">
                      {item.contacts?.address || "Alamat tidak tersedia"}
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <Link
                      href={`/delivery-notes/${item.id}`}
                      className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                    >
                      <Eye size={16} /> Lihat Surat Jalan
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
