"use client";

import React, { useState, useEffect } from "react";
import { Printer, Save, Banknote, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/axios";
import CurrencyInput from "@/components/CurrencyInput";

// --- HELPER FORMAT TEXT & ANGKA ---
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

const toLocalISOString = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
};

const getFormattedDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

interface Account {
  account_code: string;
  account_name: string;
}

// --- KOMPONEN FORM INPUT SLIP ---
const SlipForm = ({ title, data, setData }: any) => (
  <div className="print:hidden glass-panel p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
    <h3 className="font-bold text-slate-700 border-b border-slate-200/50 pb-2">
      {title}
    </h3>
    <div>
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
        Nama Penerima
      </label>
      <input
        type="text"
        value={data.nama}
        onChange={(e) => setData({ ...data, nama: e.target.value })}
        className="w-full text-sm font-semibold text-slate-800 px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50"
        placeholder="Contoh: Budi Santoso"
      />
    </div>
    <div>
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
        Keterangan / Tujuan
      </label>
      <textarea
        rows={2}
        value={data.keterangan}
        onChange={(e) => setData({ ...data, keterangan: e.target.value })}
        className="w-full text-sm font-semibold text-slate-800 px-3 py-2 border border-slate-200 rounded-lg outline-none resize-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50"
        placeholder="Contoh: Gaji Bulan Agustus"
      />
    </div>
    <div>
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
        Nominal Gaji (Rp)
      </label>
      <CurrencyInput
        value={data.nominal || ""}
        onValueChange={(vals: any) =>
          setData({ ...data, nominal: vals.floatValue || 0 })
        }
        className="w-full text-base font-black text-emerald-600 px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-50"
      />
    </div>
  </div>
);

// --- KOMPONEN KERTAS CETAK (Dioptimasi agar presisi separuh A4) ---
const SlipPaper = ({ data, isBottom, transactionDate }: any) => (
  // flex-1 memastikan slip ini memakan persis 50% dari parent (A4 container)
  <div
    className={`w-full flex-1 p-8 relative flex flex-col justify-between box-border ${!isBottom ? "border-b-2 border-dashed border-slate-300" : ""}`}
  >
    <div>
      <div className="text-center border-b-[3px] border-black pb-3 mb-5">
        <h1 className="text-2xl font-black uppercase tracking-widest text-black">
          KOPERASI TRISAKTI BHAKTI
        </h1>
        <p className="text-sm font-bold mt-1 text-black">SLIP GAJI KARYAWAN</p>
      </div>
      <div className="space-y-4 text-sm text-black">
        <div className="flex">
          <span className="w-40 font-bold">Tanggal</span>
          <span>: {getFormattedDate(transactionDate)}</span>
        </div>
        <div className="flex">
          <span className="w-40 font-bold mt-1">Dibayarkan kepada</span>
          <span className="font-bold text-base border-b border-black flex-1 border-dotted pb-0.5 uppercase tracking-wide">
            : {data.nama || "-"}
          </span>
        </div>
        <div className="flex">
          <span className="w-40 font-bold">Tujuan / Keterangan</span>
          <span className="flex-1">: {data.keterangan}</span>
        </div>

        {data.nominal > 0 && (
          <div className="mt-6 bg-slate-50 border-[1.5px] border-slate-300 print:border-black/30 p-3.5 rounded-lg flex gap-4 items-center">
            <span className="font-bold text-slate-600 italic shrink-0">
              Terbilang :
            </span>
            <span className="font-bold text-base leading-snug text-black">
              # {terbilang(data.nominal)} Rupiah #
            </span>
          </div>
        )}
      </div>
    </div>

    <div className="flex justify-between items-end mt-6">
      <div className="w-64">
        <div className="bg-white border-[2px] border-black p-2.5 text-center shadow-sm print:shadow-none">
          <span className="text-xs font-bold uppercase tracking-widest block mb-1">
            Total Dibayarkan
          </span>
          <span className="text-xl font-black tracking-tight text-black">
            {data.nominal > 0 ? formatMoney(data.nominal) : "Rp -"}
          </span>
        </div>
      </div>
      <div className="w-40 text-center text-black">
        <p className="mb-12 font-semibold text-sm">Penerima,</p>
        <div className="border-b border-black"></div>
        <p className="text-xs mt-1 font-bold">
          {data.nama || "( .......................... )"}
        </p>
      </div>
      <div className="w-40 text-center text-black">
        <p className="mb-12 font-semibold text-sm">Pengurus,</p>
        <div className="border-b border-black"></div>
        <p className="text-xs mt-1 font-bold">Ketua Koperasi</p>
      </div>
    </div>
  </div>
);

// ==========================================
// MAIN COMPONENT PAGE
// ==========================================
export default function SalarySlipsPage() {
  const [cashAccounts, setCashAccounts] = useState<Account[]>([]);
  const [expenseAccounts, setExpenseAccounts] = useState<Account[]>([]);
  const [cashAccount, setCashAccount] = useState("");
  const [expenseAccount, setExpenseAccount] = useState("6-1500");

  const [transactionDate, setTransactionDate] = useState(() => {
    return toLocalISOString(new Date());
  });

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

      const defaultBeban = expenses.find((a) => a.account_code === "6-1500");
      if (defaultBeban) {
        setExpenseAccount("6-1500");
      } else if (expenses.length > 0) {
        setExpenseAccount(expenses[0].account_code);
      }
    } catch (error) {}
  };

  const handleSaveAndPrint = async () => {
    if (slip1.nominal === 0 && slip2.nominal === 0) {
      return toast.error("Harap isi nominal gaji minimal untuk 1 slip.");
    }

    if (!cashAccount || !expenseAccount) {
      return toast.error(
        "Silakan pilih Sumber Dana dan Akun Beban Gaji terlebih dahulu!",
      );
    }

    if (!transactionDate) {
      return toast.error("Tentukan tanggal pembayaran gaji terlebih dahulu.");
    }

    const toastId = toast.loading("Mencatat Beban Gaji ke Jurnal...");
    try {
      for (const slip of [slip1, slip2]) {
        if (slip.nominal > 0) {
          const descName = slip.nama ? ` ${slip.nama}` : "";
          const desc = `Gaji${descName}`;

          const payload = {
            transaction_date: transactionDate,
            description: desc,
            lines: [
              {
                account_code: expenseAccount,
                debit: slip.nominal,
                credit: 0,
              },
              {
                account_code: cashAccount,
                debit: 0,
                credit: slip.nominal,
              },
            ],
          };

          await api.post("/manual-journals", payload);
        }
      }

      toast.success("Berhasil disimpan ke Laporan Keuangan secara terpisah!", {
        id: toastId,
      });

      setTimeout(() => {
        window.print();
      }, 1000);
    } catch (error) {
      return toast.error("Gagal menyimpan ke jurnal.", { id: toastId });
    }
  };

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8">
      <div className="max-w-[210mm] mx-auto space-y-6">
        {/* HEADER & SETTING AKUN (NON-PRINT) */}
        <div className="print:hidden">
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3 mb-6">
            <Banknote className="text-emerald-500" size={28} /> Cetak & Catat
            Slip Gaji
          </h1>

          <div className="glass-panel border border-slate-200 p-6 rounded-3xl shadow-sm grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                <Calendar size={14} className="text-indigo-500" /> Tanggal
                Transaksi
              </label>
              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-bold text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Ambil Uang Dari (Kas)
              </label>
              <select
                value={cashAccount}
                onChange={(e) => setCashAccount(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-bold text-sm outline-none focus:border-indigo-400 transition"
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
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Masuk Sebagai (Beban)
              </label>
              <select
                value={expenseAccount}
                onChange={(e) => setExpenseAccount(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg font-bold text-sm outline-none focus:border-indigo-400 transition"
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
          </div>

          <button
            onClick={handleSaveAndPrint}
            className="mt-4 bg-slate-900 hover:bg-slate-800 text-white w-full px-6 py-4 rounded-xl font-black text-sm uppercase tracking-widest flex justify-center items-center gap-2 shadow-lg shadow-slate-200 transition-all active:scale-[0.98]"
          >
            <Printer size={18} /> Simpan ke Laporan & Cetak Slip (PDF)
          </button>
        </div>

        {/* FORM INPUT SLIP */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
          <SlipForm
            title="Input Slip Karyawan 1"
            data={slip1}
            setData={setSlip1}
          />
          <SlipForm
            title="Input Slip Karyawan 2"
            data={slip2}
            setData={setSlip2}
          />
        </div>

        {/* KERTAS CETAK (A4 - Tepat 296mm dengan display flex-col untuk bagi 2) */}
        <div className="print-wrapper w-[210mm] h-[296mm] mx-auto bg-white shadow-2xl print:shadow-none print:w-[210mm] print:h-[297mm] flex flex-col text-black box-border overflow-hidden">
          <SlipPaper
            data={slip1}
            isBottom={false}
            transactionDate={transactionDate}
          />
          <SlipPaper
            data={slip2}
            isBottom={true}
            transactionDate={transactionDate}
          />
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            margin: 0;
            padding: 0;
          }
          .print\\:hidden,
          aside,
          nav,
          header {
            display: none !important;
          }
          main {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background: white;
          }
          .min-h-screen {
            padding: 0 !important;
            background: white !important;
          }
          /* Memastikan container pembungkus memakan tepat 1 lembar A4 */
          .print-wrapper {
            width: 210mm !important;
            height: 296.5mm !important;
            margin: 0 !important;
            box-shadow: none !important;
            page-break-after: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
