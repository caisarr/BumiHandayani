"use client";
import { useState } from "react";
import { FileSpreadsheet, Calendar, ArrowLeft } from "lucide-react";
import Link from "next/link"; // Untuk tombol kembali

export default function ReportsPage() {
  // Default tanggal: Awal bulan ini s/d Hari ini
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState(
    firstDay.toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  const handleDownload = () => {
    setLoading(true);
    // Cara paling simpel download file: Buka URL-nya di tab baru
    // Browser akan otomatis memicu download
    const url = `http://localhost:8000/reports/download?start_date=${startDate}&end_date=${endDate}`;
    window.open(url, "_blank");

    // Matikan loading setelah 1 detik (hanya efek visual)
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-800">
      <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-xl overflow-hidden">
        {/* Header Hijau (Beda warna biar segar) */}
        <div className="bg-emerald-700 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="bg-emerald-800 p-2 rounded hover:bg-emerald-600 transition"
            >
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
          </div>
          <FileSpreadsheet size={28} />
        </div>

        <div className="p-8">
          <p className="text-gray-600 mb-6">
            Pilih periode laporan yang ingin dicetak. Sistem akan menghasilkan
            file Excel berisi Jurnal Umum, Buku Besar, Neraca, dan Laba Rugi.
          </p>

          {/* Input Tanggal */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Dari Tanggal
              </label>
              <div className="relative">
                <Calendar
                  className="absolute left-3 top-2.5 text-gray-400"
                  size={18}
                />
                <input
                  type="date"
                  className="w-full border p-2 pl-10 rounded-lg"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Sampai Tanggal
              </label>
              <div className="relative">
                <Calendar
                  className="absolute left-3 top-2.5 text-gray-400"
                  size={18}
                />
                <input
                  type="date"
                  className="w-full border p-2 pl-10 rounded-lg"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Tombol Download */}
          <button
            onClick={handleDownload}
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-xl font-bold shadow-lg flex justify-center items-center gap-2 transition transform hover:-translate-y-1"
          >
            {loading ? (
              "Sedang Memproses..."
            ) : (
              <>
                <FileSpreadsheet size={24} /> Download Laporan Excel
              </>
            )}
          </button>

          <div className="mt-6 text-center text-sm text-gray-400">
            *Pastikan pop-up blocker dimatikan jika download tidak mulai
            otomatis.
          </div>
        </div>
      </div>
    </div>
  );
}
