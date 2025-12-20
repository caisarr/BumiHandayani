"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";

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

export default function LedgerPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState("");

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(
    firstDay.toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(today.toISOString().split("T")[0]);

  const [ledgerData, setLedgerData] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link
            href="/"
            className="p-2 bg-white rounded-full shadow hover:bg-slate-100"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Buku Besar (Ledger)
            </h1>
            <p className="text-slate-500 text-sm">
              Rincian mutasi & saldo per akun
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 items-end md:items-center">
          <div className="w-full md:w-1/3">
            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">
              Pilih Akun
            </label>
            <select
              className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
            >
              {accounts.map((a) => (
                <option key={a.account_code} value={a.account_code}>
                  {a.account_code} - {a.account_name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">
                Dari
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border p-2 rounded-lg text-sm"
              />
            </div>
            <span className="mb-2">-</span>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">
                Sampai
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border p-2 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-xs">
              <tr>
                <th className="p-4 text-left">Tanggal</th>
                <th className="p-4 text-left">Ref</th>
                <th className="p-4 text-left">Keterangan</th>
                <th className="p-4 text-right">Debit</th>
                <th className="p-4 text-right">Kredit</th>
                <th className="p-4 text-right">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Memuat data...
                  </td>
                </tr>
              ) : ledgerData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Tidak ada transaksi.
                  </td>
                </tr>
              ) : (
                ledgerData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="p-4 text-slate-500">{row.date}</td>
                    <td className="p-4 text-blue-600 text-xs font-mono">
                      {row.ref}
                    </td>
                    <td className="p-4 font-medium">{row.description}</td>
                    <td className="p-4 text-right text-slate-600">
                      {row.debit > 0 ? row.debit.toLocaleString("id-ID") : "-"}
                    </td>
                    <td className="p-4 text-right text-slate-600">
                      {row.credit > 0
                        ? row.credit.toLocaleString("id-ID")
                        : "-"}
                    </td>
                    <td className="p-4 text-right font-bold text-slate-800">
                      {row.balance.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
