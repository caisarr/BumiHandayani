"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Book, Calendar, Filter, Wallet } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import SearchableSelect from "@/components/SearchableSelect"; // <-- Import Komponen Searchable

type Transaction = {
  date: string;
  description: string;
  ref: string;
  debit: number;
  credit: number;
  balance: number;
};

type Account = {
  account_code: string;
  account_name: string;
};

// --- HELPER TIMEZONE ---
const toLocalISOString = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
};

export default function LedgerPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState("");

  // --- INISIALISASI TANGGAL FIXED ---
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Tanggal 1 bulan ini
    return toLocalISOString(d);
  });

  const [endDate, setEndDate] = useState(() => {
    return toLocalISOString(new Date()); // Hari ini
  });

  const [ledgerData, setLedgerData] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  // Helper Format Rupiah
  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatTanggal = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  useEffect(() => {
    api.get("/accounts").then((res) => {
      setAccounts(res.data);
      if (res.data.length > 0) setSelectedAccount(res.data[0].account_code);
    });
  }, []);

  useEffect(() => {
    if (!selectedAccount) return;

    const fetchLedger = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/ledger`, {
          params: {
            account_code: selectedAccount,
            start_date: startDate,
            end_date: endDate,
          },
        });
        setLedgerData(res.data.transactions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLedger();
  }, [selectedAccount, startDate, endDate]);

  // Transform data accounts agar sesuai dengan prop 'options' di SearchableSelect
  const accountOptions = accounts.map((a) => ({
    value: a.account_code,
    label: `${a.account_code} - ${a.account_name}`,
  }));

  return (
    <div className="min-h-screen bg-transparent font-sans text-slate-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2.5 glass-panel rounded-xl shadow-sm border border-slate-200 hover:text-indigo-600 transition group"
            >
              <ArrowLeft
                size={20}
                className="group-hover:-translate-x-1 transition-transform"
              />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Book className="text-blue-600" size={28} /> Buku Besar
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Pantau detail mutasi dan histori saldo per akun
              </p>
            </div>
          </div>
        </div>

        {/* CONTROLS CARD */}
        <div className="glass-panel p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-4 items-end z-20 relative">
          {/* PILIH AKUN DENGAN SEARCHABLE SELECT */}
          <div className="w-full lg:flex-1 relative z-30">
            <label className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-2 ml-1">
              <Wallet size={14} /> Pilih Akun (Ketik untuk cari)
            </label>
            <SearchableSelect
              options={accountOptions}
              value={selectedAccount}
              onChange={(val) => setSelectedAccount(String(val))}
              placeholder="Ketik kode atau nama akun..."
              className="w-full shadow-sm"
            />
          </div>

          {/* PILIH TANGGAL */}
          <div className="w-full lg:w-auto flex items-center bg-transparent border border-slate-300 p-1.5 rounded-2xl overflow-hidden relative z-10">
            <div className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50/50 rounded-xl transition">
              <Calendar size={18} className="text-slate-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">
                  Dari Tanggal
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full cursor-pointer"
                />
              </div>
            </div>

            <div className="w-px h-8 bg-slate-200 mx-1 shrink-0"></div>

            <div className="flex items-center gap-2 px-3 py-1.5 hover:bg-white rounded-lg transition">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">
                  Sampai Tanggal
                </span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="glass-panel rounded-3xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="overflow-x-auto max-h-[60vh] relative custom-scrollbar">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/90 backdrop-blur-md text-slate-500 font-bold uppercase text-[11px] tracking-wider border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-4 whitespace-nowrap w-[15%]">Tanggal</th>
                  <th className="p-4 whitespace-nowrap w-[10%]">Ref</th>
                  <th className="p-4 whitespace-nowrap w-[35%]">Keterangan</th>
                  <th className="p-4 text-right whitespace-nowrap w-[13%]">
                    Debit
                  </th>
                  <th className="p-4 text-right whitespace-nowrap w-[13%]">
                    Kredit
                  </th>
                  <th className="p-4 text-right whitespace-nowrap w-[14%] bg-slate-100/50">
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {loading ? (
                  // Skeleton Loading
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td className="p-4">
                        <Skeleton className="h-5 w-[80px]" />
                      </td>
                      <td className="p-4">
                        <Skeleton className="h-5 w-[50px]" />
                      </td>
                      <td className="p-4">
                        <Skeleton className="h-5 w-[220px]" />
                      </td>
                      <td className="p-4 text-right">
                        <Skeleton className="h-5 w-[90px]" />
                      </td>
                      <td className="p-4 text-right">
                        <Skeleton className="h-5 w-[90px]" />
                      </td>
                      <td className="p-4 text-right bg-slate-50/50">
                        <Skeleton className="h-5 w-[110px]" />
                      </td>
                    </tr>
                  ))
                ) : ledgerData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-16 text-center text-slate-400">
                      <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Filter className="text-slate-300" size={32} />
                      </div>
                      <p className="font-medium text-slate-500">
                        Tidak ada transaksi pada periode ini.
                      </p>
                      <p className="text-xs mt-1">
                        Coba sesuaikan rentang tanggal pencarian.
                      </p>
                    </td>
                  </tr>
                ) : (
                  ledgerData.map((row, idx) => {
                    const isOpeningBalance = row.description
                      .toLowerCase()
                      .includes("saldo awal");

                    return (
                      <tr
                        key={idx}
                        className={`hover:bg-blue-50/30 transition-colors duration-150 ${
                          isOpeningBalance
                            ? "bg-indigo-50/40"
                            : "even:bg-slate-50/50"
                        }`}
                      >
                        <td className="p-4 font-medium whitespace-nowrap text-slate-700">
                          {formatTanggal(row.date)}
                        </td>
                        <td className="p-4">
                          {row.ref && row.ref !== "-" ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-white text-slate-500 border border-slate-200 shadow-sm">
                              {row.ref}
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="p-4 text-slate-800">
                          <span
                            className={
                              isOpeningBalance
                                ? "font-bold text-indigo-700 text-xs uppercase tracking-wide"
                                : ""
                            }
                          >
                            {row.description}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono font-medium">
                          {row.debit > 0 ? (
                            <span className="text-emerald-600">
                              {formatRupiah(row.debit)}
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="p-4 text-right font-mono font-medium">
                          {row.credit > 0 ? (
                            <span className="text-rose-600">
                              {formatRupiah(row.credit)}
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-slate-800 bg-slate-50/50">
                          {formatRupiah(row.balance)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
