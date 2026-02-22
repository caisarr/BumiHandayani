"use client";

import React, { useState, useEffect } from "react";
import { Printer, Save, Banknote } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/axios";
import CurrencyInput from "@/components/CurrencyInput";

const formatMoney = (val: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);
};

const terbilang = (angka: number): string => {
  const huruf = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  if (angka < 12) return huruf[angka];
  if (angka < 20) return terbilang(angka - 10) + " Belas";
  if (angka < 100)
    return (
      terbilang(Math.floor(angka / 10)) +
      " Puluh " +
      (angka % 10 > 0 ? terbilang(angka % 10) : "")
    );
  if (angka < 200)
    return "Seratus " + (angka - 100 > 0 ? terbilang(angka - 100) : "");
  if (angka < 1000)
    return (
      terbilang(Math.floor(angka / 100)) +
      " Ratus " +
      (angka % 100 > 0 ? terbilang(angka % 100) : "")
    );
  if (angka < 2000)
    return "Seribu " + (angka - 1000 > 0 ? terbilang(angka - 1000) : "");
  if (angka < 1000000)
    return (
      terbilang(Math.floor(angka / 1000)) +
      " Ribu " +
      (angka % 1000 > 0 ? terbilang(angka % 1000) : "")
    );
  if (angka < 1000000000)
    return (
      terbilang(Math.floor(angka / 1000000)) +
      " Juta " +
      (angka % 1000000 > 0 ? terbilang(angka % 1000000) : "")
    );
  return "";
};

interface Account {
  account_code: string;
  account_name: string;
}

export default function SalarySlipsPage() {
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);
  const [expenseAccounts, setExpenseAccounts] = useState<Account[]>([]);
  const [cashAccount, setCashAccount] = useState("");
  const [expenseAccount, setExpenseAccount] = useState("");

  const [dateStr, setDateStr] = useState("");
  const [slip1, setSlip1] = useState({
    nama: "",
    keterangan: "Gaji Bulan ",
    nominal: 0,
  });
  const [slip2, setSlip2] = useState({
    nama: "",
    keterangan: "Gaji Bulan ",
    nominal: 0,
  });

  useEffect(() => {
    const today = new Date();
    const formattedDate = today.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    setDateStr(formattedDate);
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/chart-of-accounts");
      const all: Account[] = res.data;
      const cash = all.filter((a) => a.account_code.startsWith("1"));
      const expenses = all.filter(
        (a) => a.account_code.startsWith("5") || a.account_code.startsWith("6"),
      );
      setCashAccounts(cash);
      setExpenseAccounts(expenses);
      if (cash.length > 0) setCashAccount(cash[0].account_code);
    } catch (error) {}
  };

  const handleSaveAndPrint = async () => {
    const totalSalary = slip1.nominal + slip2.nominal;

    if (totalSalary > 0) {
      if (!cashAccount || !expenseAccount) {
        return toast.error(
          "Silakan pilih Sumber Dana dan Akun Beban Gaji terlebih dahulu!",
        );
      }

      const names = [slip1.nama, slip2.nama]
        .filter((n) => n.trim() !== "")
        .join(", ");
      const description = `Pembayaran Gaji: ${names || "Karyawan"}`;
      const payload = {
        transaction_date: new Date().toISOString().split("T")[0],
        description: description,
        lines: [
          {
            account_code: expenseAccount,
            debit: totalSalary,
            credit: 0,
          },
          {
            account_code: cashAccount,
            debit: 0,
            credit: totalSalary,
          },
        ],
      };

      const toastId = toast.loading("Mencatat Beban Gaji ke Jurnal...");
      try {
        await api.post("/manual-journals", payload);
        toast.success("Berhasil disimpan ke Laporan Keuangan!", {
          id: toastId,
        });
      } catch (error) {
        return toast.error("Gagal menyimpan ke jurnal.", { id: toastId });
      }
    }

    // Trigger Print (iPad Safari Fix)
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  const SlipForm = ({ title, data, setData }: any) => (
    <div className="print:hidden bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <h3 className="font-bold text-slate-700 border-b pb-2">{title}</h3>
      <div>
        <label className="text-xs font-bold text-slate-500">
          Nama Penerima
        </label>
        <input
          type="text"
          value={data.nama}
          onChange={(e) => setData({ ...data, nama: e.target.value })}
          className="w-full text-[16px] px-3 py-2 border rounded-md"
          placeholder="Contoh: Budi Santoso"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-500">
          Keterangan / Tujuan
        </label>
        <input
          type="text"
          value={data.keterangan}
          onChange={(e) => setData({ ...data, keterangan: e.target.value })}
          className="w-full text-[16px] px-3 py-2 border rounded-md"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-500">
          Nominal Gaji (Rp)
        </label>
        <CurrencyInput
          value={data.nominal}
          /* UBAH BARIS DI BAWAH INI */
          onValueChange={(vals) =>
            setData({ ...data, nominal: vals.floatValue || 0 })
          }
          className="w-full text-[16px] font-bold text-blue-700 px-3 py-2 border rounded-md"
        />
      </div>
    </div>
  );

  const SlipPaper = ({ data }: any) => (
    <div className="w-full h-[140mm] p-8 relative flex flex-col justify-between border-b border-dashed border-slate-300 print:border-none">
      <div>
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-black uppercase tracking-widest">
            KOPERASI TRISAKTI BHAKTI
          </h1>
          <p className="text-sm font-medium italic mt-1 text-slate-600">
            Bukti Pembayaran / Voucher Keluar
          </p>
        </div>
        <div className="space-y-4 text-base">
          <div className="flex">
            <span className="w-40 font-bold">Tanggal</span>
            <span>: {dateStr}</span>
          </div>
          <div className="flex">
            <span className="w-40 font-bold">Dibayarkan kepada</span>
            <span className="font-bold text-lg border-b border-black flex-1 border-dotted pb-1">
              : {data.nama || "-"}
            </span>
          </div>
          <div className="flex">
            <span className="w-40 font-bold">Tujuan / Keterangan</span>
            <span className="flex-1">: {data.keterangan}</span>
          </div>

          {data.nominal > 0 && (
            <div className="mt-8 bg-slate-50 border-2 border-slate-300 p-4 rounded-lg flex gap-4 items-center">
              <span className="font-bold text-slate-500 italic shrink-0">
                Terbilang :
              </span>
              <span className="font-bold text-lg leading-relaxed">
                {terbilang(data.nominal)} Rupiah
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-end mt-12">
        <div className="w-64">
          <div className="bg-white border-2 border-black p-3">
            <span className="text-sm font-bold text-slate-500 block mb-1">
              Total Dibayarkan
            </span>
            <span className="text-3xl font-black tracking-tight">
              {data.nominal > 0 ? formatMoney(data.nominal) : ""}
            </span>
          </div>
        </div>
        <div className="w-48 text-center">
          <p className="mb-16 font-medium">Penerima,</p>
          <div className="border-b border-black"></div>
          <p className="text-sm mt-1">
            {data.nama || "( .......................... )"}
          </p>
        </div>
        <div className="w-48 text-center">
          <p className="mb-16 font-medium">Pengurus,</p>
          <div className="border-b border-black"></div>
          <p className="text-sm mt-1">Bendahara</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* HEADER & SETTING AKUN (NON-PRINT) */}
        <div className="print:hidden">
          <h1 className="text-2xl font-bold flex items-center gap-3 mb-6">
            <Banknote className="text-emerald-500" /> Cetak & Catat Slip Gaji
          </h1>

          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-indigo-800 mb-1">
                Ambil Uang Dari (Kas/Bank)
              </label>
              <select
                value={cashAccount}
                onChange={(e) => setCashAccount(e.target.value)}
                className="w-full px-3 py-2 rounded-md font-bold text-sm outline-none"
              >
                <option value="" disabled>
                  -- Pilih Kas --
                </option>
                {cashAccounts.map((a) => (
                  <option key={a.account_code} value={a.account_code}>
                    {a.account_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-indigo-800 mb-1">
                Masuk Sebagai (Beban Gaji)
              </label>
              <select
                value={expenseAccount}
                onChange={(e) => setExpenseAccount(e.target.value)}
                className="w-full px-3 py-2 rounded-md font-bold text-sm outline-none"
              >
                <option value="" disabled>
                  -- Pilih Akun Biaya --
                </option>
                {expenseAccounts.map((a) => (
                  <option key={a.account_code} value={a.account_code}>
                    {a.account_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleSaveAndPrint}
                className="bg-emerald-600 hover:bg-emerald-700 text-white w-full px-6 py-2.5 rounded-md font-bold flex justify-center items-center gap-2 shadow-md"
              >
                <Save size={18} /> Simpan ke Laporan & Cetak
              </button>
            </div>
          </div>
        </div>

        {/* FORM INPUT SLIP */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
          <SlipForm
            title="Input Slip Pertama"
            data={slip1}
            setData={setSlip1}
          />
          <SlipForm title="Input Slip Kedua" data={slip2} setData={setSlip2} />
        </div>

        {/* KERTAS CETAK (A4) */}
        <div className="w-[210mm] min-h-[297mm] mx-auto bg-white shadow-xl print:shadow-none print:w-full">
          <SlipPaper data={slip1} />
          <SlipPaper data={slip2} />
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            background: white;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print\\:hidden,
          aside,
          nav {
            display: none !important;
          }
          main {
            margin-left: 0 !important;
            width: 100% !important;
          }
          * {
            box-sizing: border-box !important;
          }
        }
      `}</style>
    </div>
  );
}
