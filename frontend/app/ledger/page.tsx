"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import {
  ArrowLeft,
  Book,
  Calendar,
  Filter,
  ArrowRight,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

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

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-8">
          <Link
            href="/"
            className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 text-slate-500 transition"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Book className="text-blue-600" /> Buku Besar
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Detail mutasi dan histori saldo per akun.
            </p>
          </div>
        </div>

        {/* CONTROLS CARD */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col lg:flex-row gap-6 items-end">
          {/* PILIH AKUN */}
          <div className="w-full lg:flex-1">
            <label className="text-xs font-bold text-slate-400 uppercase block mb-2 flex items-center gap-1">
              <Wallet size={14} /> Pilih Akun
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-slate-50 border border-slate-200 p-3 pl-4 pr-10 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 transition"
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
              >
                {accounts.map((a) => (
                  <option key={a.account_code} value={a.account_code}>
                    {a.account_code} - {a.account_name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-400">
                <ArrowRight size={16} className="rotate-90" />
              </div>
            </div>
          </div>

          {/* PILIH TANGGAL */}
          <div className="w-full lg:w-auto flex flex-col md:flex-row gap-2 md:items-center bg-slate-50 p-1.5 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 px-2 py-1 flex-1">
              <Calendar size={18} className="text-slate-400" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">
                  Dari
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-transparent text-sm font-bold text-slate-700 outline-none w-full cursor-pointer"
                />
              </div>
            </div>

            <div className="hidden md:block w-px h-8 bg-slate-200"></div>

            <div className="flex items-center gap-2 px-2 py-1 flex-1">
              <div className="flex flex-col items-end w-full">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none text-right w-full">
                  Sampai
                </span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent text-sm font-bold text-slate-700 outline-none text-right w-full cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-500 font-bold uppercase text-xs border-b border-slate-200">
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
                  <th className="p-4 text-right whitespace-nowrap w-[14%] bg-slate-200/50">
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  // Skeleton Loading
                  [1, 2, 3, 4, 5].map((i) => (
                    <tr key={i}>
                      <td className="p-4">
                        <Skeleton width={100} />
                      </td>
                      <td className="p-4">
                        <Skeleton width={60} />
                      </td>
                      <td className="p-4">
                        <Skeleton width={200} />
                      </td>
                      <td className="p-4 text-right">
                        <Skeleton width={100} />
                      </td>
                      <td className="p-4 text-right">
                        <Skeleton width={100} />
                      </td>
                      <td className="p-4 text-right bg-slate-50/50">
                        <Skeleton width={120} />
                      </td>
                    </tr>
                  ))
                ) : ledgerData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-20 text-center text-slate-400">
                      <Filter className="mx-auto mb-3 opacity-20" size={48} />
                      <p>Tidak ada transaksi pada periode ini.</p>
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
                        className={`even:bg-slate-50 hover:bg-blue-50/30 transition ${
                          isOpeningBalance ? "bg-amber-50/50" : ""
                        }`}
                      >
                        <td className="p-4 text-slate-600 font-medium whitespace-nowrap">
                          {formatTanggal(row.date)}
                        </td>
                        <td className="p-4">
                          {row.ref ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-500 border border-slate-200">
                              {row.ref}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="p-4 text-slate-800">
                          <span
                            className={
                              isOpeningBalance ? "font-bold text-amber-700" : ""
                            }
                          >
                            {row.description}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono text-slate-500">
                          {row.debit > 0 ? (
                            <span className="text-emerald-600 font-medium">
                              {formatRupiah(row.debit)}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="p-4 text-right font-mono text-slate-500">
                          {row.credit > 0 ? (
                            <span className="text-rose-600 font-medium">
                              {formatRupiah(row.credit)}
                            </span>
                          ) : (
                            "-"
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
