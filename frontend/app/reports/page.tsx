"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  FileText,
  Download,
  ArrowLeft,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
} from "lucide-react";
import Link from "next/link";

export default function ReportsPage() {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState(
    firstDay.toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/reports/view?start_date=${startDate}&end_date=${endDate}`
      );
      setData(res.data);
    } catch (error) {
      console.error("Gagal ambil laporan:", error);
      alert("Gagal memuat laporan. Cek backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [startDate, endDate]);

  const handleDownload = () => {
    // Ambil base URL dari env atau default localhost
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    window.open(
      `${baseUrl}/reports/download?start_date=${startDate}&end_date=${endDate}`,
      "_blank"
    );
  };

  const formatRp = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val || 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="bg-white p-2 rounded-full shadow hover:bg-slate-100 transition"
            >
              <ArrowLeft size={24} className="text-slate-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="text-blue-600" /> Laporan Keuangan
              </h1>
              <p className="text-slate-500 text-sm">
                Neraca & Laba Rugi Real-time
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-lg shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 px-2">
              <Calendar size={16} className="text-slate-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="text-sm outline-none font-medium text-slate-600"
              />
              <span className="text-slate-300">-</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="text-sm outline-none font-medium text-slate-600"
              />
            </div>
            <button
              onClick={handleDownload}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition"
            >
              <Download size={16} /> Excel
            </button>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card
            title="Total Pendapatan"
            value={data?.summary?.total_pendapatan}
            icon={<TrendingUp size={24} />}
            color="text-green-600"
            bg="bg-green-50"
            loading={loading}
          />
          <Card
            title="Total Beban"
            value={data?.summary?.total_beban}
            icon={<TrendingDown size={24} />}
            color="text-red-600"
            bg="bg-red-50"
            loading={loading}
          />
          <Card
            title="Laba Bersih"
            value={data?.summary?.laba_bersih}
            icon={<DollarSign size={24} />}
            color="text-blue-600"
            bg="bg-blue-50"
            loading={loading}
          />
          <Card
            title="Total Aset"
            value={data?.summary?.total_aset}
            icon={<PieChart size={24} />}
            color="text-purple-600"
            bg="bg-purple-50"
            loading={loading}
          />
        </div>

        {/* TABLES GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* TABEL LABA RUGI */}
          <div className="bg-white rounded-xl shadow border border-slate-100 overflow-hidden">
            <div className="bg-blue-900 text-white px-6 py-4 flex justify-between items-center">
              <h3 className="font-bold">Laporan Laba Rugi</h3>
              <span className="text-xs bg-blue-800 px-2 py-1 rounded">
                Income Statement
              </span>
            </div>
            <div className="p-6">
              {loading ? (
                <Skeleton />
              ) : (
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-50">
                    {data?.laba_rugi?.map((row: any, idx: number) => {
                      const isBold =
                        row.Deskripsi.includes("TOTAL") ||
                        row.Deskripsi.includes("LABA");
                      const isResult = row.Deskripsi.includes("LABA BERSIH");
                      return (
                        <tr key={idx} className={isResult ? "bg-blue-50" : ""}>
                          <td
                            className={`py-3 ${
                              isBold
                                ? "font-bold text-slate-800"
                                : "text-slate-600"
                            }`}
                          >
                            {row.Deskripsi}
                          </td>
                          <td
                            className={`py-3 text-right font-mono ${
                              isBold ? "font-bold" : ""
                            } ${isResult ? "text-blue-700 text-lg" : ""}`}
                          >
                            {formatRp(row.Jumlah)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* TABEL NERACA */}
          <div className="bg-white rounded-xl shadow border border-slate-100 overflow-hidden">
            <div className="bg-slate-800 text-white px-6 py-4 flex justify-between items-center">
              <h3 className="font-bold">Neraca Keuangan</h3>
              <span className="text-xs bg-slate-700 px-2 py-1 rounded">
                Balance Sheet
              </span>
            </div>
            <div className="p-6">
              {loading ? (
                <Skeleton />
              ) : (
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-50">
                    {data?.neraca?.map((row: any, idx: number) => {
                      const isBold = row.Deskripsi.includes("TOTAL");
                      return (
                        <tr key={idx}>
                          <td
                            className={`py-3 ${
                              isBold
                                ? "font-bold text-slate-800"
                                : "text-slate-600"
                            }`}
                          >
                            {row.Deskripsi}
                          </td>
                          <td
                            className={`py-3 text-right font-mono ${
                              isBold ? "font-bold text-slate-900" : ""
                            }`}
                          >
                            {formatRp(row.Jumlah)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Komponen Kecil
function Card({ title, value, icon, color, bg, loading }: any) {
  const formatRp = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val || 0);

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 hover:shadow-md transition">
      <div className={`${bg} ${color} p-3 rounded-lg`}>{icon}</div>
      <div>
        <p className="text-xs text-slate-500 font-bold uppercase">{title}</p>
        {loading ? (
          <div className="h-6 w-24 bg-slate-100 animate-pulse rounded mt-1" />
        ) : (
          <p className="text-xl font-bold text-slate-800">{formatRp(value)}</p>
        )}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex justify-between">
          <div className="h-4 w-1/3 bg-slate-100 rounded animate-pulse" />
          <div className="h-4 w-1/4 bg-slate-100 rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}
