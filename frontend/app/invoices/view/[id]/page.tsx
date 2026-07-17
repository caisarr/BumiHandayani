"use client";

import { useState, useEffect, use, useMemo, Fragment } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Printer, Pencil, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner"; // DITAMBAHKAN

// --- KONSTANTA & TYPE DEFINITIONS ---

export const CATEGORIES = [
  "KARBOHIDRAT",
  "BUMBU",
  "SAYUR",
  "PROTEIN",
  "KEDELAI",
  "BUAH",
  "SNACK",
  "OPERASIONAL",
  "LAINNYA",
];

type InvoiceItem = {
  id: number;
  quantity: number;
  price: number;
  subtotal: number;
  products?: { name: string; unit: string; category?: string };
  product_name_snapshot?: string;
  product_unit_snapshot?: string;
};

type InvoiceHeader = {
  id: number;
  invoice_number: string;
  transaction_date: string;
  total_amount: number;
  status: string;
  issuer_name?: string;
  issuer_address?: string;
  issuer_phone?: string;
  contacts: {
    name: string;
    address?: string;
    phone?: string;
  } | null;
};

type InvoiceDetail = {
  header: InvoiceHeader;
  items: InvoiceItem[];
};

// --- UTAMA: PAGE COMPONENT ---

export default function InvoiceViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch Data
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/invoices/${id}/detail`);
        const invoiceData = res.data;
        setData(invoiceData);

        // Set document.title setelah data loaded agar siap di semua platform (Print to PDF, iOS, Android)
        const customerName = invoiceData.header.contacts?.name || "PELANGGAN";
        const txDate = new Date(invoiceData.header.transaction_date);
        const tanggal = txDate.getDate();
        const bulan = txDate.toLocaleDateString("id-ID", { month: "long" });
        document.title = `INV ${customerName} ${tanggal} ${bulan}`.toUpperCase();
      } catch (err) {
        console.error(err);
        alert("Invoice tidak ditemukan atau terjadi kesalahan.");
        router.push("/transactions");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInvoice();
  }, [id, router]);

  const groupedItems = useMemo(() => {
    if (!data?.items) return {};

    const grouped = data.items.reduce(
      (acc, item) => {
        const category = item.products?.category || "LAINNYA";
        if (!acc[category]) acc[category] = [];
        acc[category].push(item);
        return acc;
      },
      {} as Record<string, InvoiceItem[]>,
    );

    return grouped;
  }, [data?.items]);

  const handlePrint = () => {
    if (!data) return;

    // Pastikan title sudah benar sebelum print (re-set agar aman di semua platform)
    const customerName = data.header.contacts?.name || "PELANGGAN";
    const txDate = new Date(data.header.transaction_date);
    const tanggal = txDate.getDate();
    const bulan = txDate.toLocaleDateString("id-ID", { month: "long" });
    document.title = `INV ${customerName} ${tanggal} ${bulan}`.toUpperCase();

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      toast("Membuka mode cetak. Gunakan Share → Print di Safari jika dialog tidak muncul.", {
        duration: 4000, icon: "🖨️",
      });
      setTimeout(() => window.print(), 500);
    } else {
      window.print();
    }
  };

  // Loading View
  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-100 gap-3 text-slate-500">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <span className="font-semibold text-sm animate-pulse">
          Memuat Data Invoice...
        </span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-transparent font-sans text-slate-800 print:bg-white print:text-black">
      {/* NAVBAR */}
      <nav className="print:hidden glass-panel border-b border-slate-200/50 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition"
          >
            <ArrowLeft size={20} /> Kembali
          </button>
          <span className="text-slate-300">|</span>
          <h1 className="font-bold text-slate-800 hidden md:block">
            Detail Transaksi #{data.header.invoice_number}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/invoices/edit/${id}`}
            className="flex items-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-700 px-4 py-2 rounded-lg font-bold transition-all text-sm"
          >
            <Pencil size={18} />{" "}
            <span className="hidden md:inline">Revisi</span>
          </Link>

          {/* DIBERIKAN onClick={handlePrint} */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-bold shadow-md transition-all hover:shadow-lg text-sm"
          >
            <Printer size={18} />{" "}
            <span className="hidden md:inline">Cetak</span>
          </button>
        </div>
      </nav>

      {/* AREA KERTAS INVOICE */}
      <main className="py-8 px-4 print:p-0 print:m-0 touch-scroll overflow-x-auto">
        {/* Tambahkan print:w-full print:min-w-0 print:max-w-none print:min-h-0 agar iPad otomatis menyesuaikan ukuran kertas */}
        <div className="mx-auto glass-panel shadow-xl rounded-3xl overflow-hidden print:shadow-none print:rounded-none max-w-[210mm] min-h-[297mm] relative min-w-[700px] print:w-full print:min-w-0 print:max-w-none print:min-h-0 border border-slate-200 print:border-none">
          <div className="p-8 md:p-12 print:p-0">
            {/* SUB-KOMPONEN UNTUK KEMUDAHAN BACA */}
            <InvoiceHeaderSection header={data.header} />

            <InvoiceRecipientSection contacts={data.header.contacts} />

            <InvoiceItemsTable groupedItems={groupedItems} />

            <InvoiceTotalSection total={data.header.total_amount} />

            <InvoiceFooterSection />
          </div>
        </div>
      </main>

      {/* GLOBAL PRINT STYLES */}
      {/* GLOBAL PRINT STYLES */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            /* Beri margin 10mm agar iPad tidak memotong area paling ujung */
            margin: 10mm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: white;
            /* Pastikan body tidak melebihi kertas */
            width: 100%;
            margin: 0;
            padding: 0;
          }
          nav {
            display: none !important;
          }
          /* Hapus shadow dan atasi masalah overflow scroll di iPad */
          .shadow-xl {
            box-shadow: none !important;
          }
          main {
            overflow: visible !important;
          }
          /* Mencegah baris tabel terpotong di tengah (antara halaman 1 & 2) */
          tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}

// --- SUB-KOMPONEN UI (Agar kode utama lebih bersih) ---

export function InvoiceHeaderSection({ header }: { header: InvoiceHeader }) {
  return (
    <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-6">
      <div className="w-[55%]">
        <h2 className="text-2xl font-bold text-slate-900 mb-1">
          {header.issuer_name || "Lobster Food Supply"}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
          {header.issuer_address || "Jl. Gudang Sentral No. 88, Jakarta"}
          {"\n"}
          {header.issuer_phone
            ? `Telp: ${header.issuer_phone}`
            : "Telp: 0812-3456-7890"}
        </p>
      </div>

      <div className="w-[40%] text-right">
        <h1 className="text-4xl font-black text-slate-200 tracking-[0.2em] mb-4 print:text-slate-400">
          INVOICE
        </h1>
        <div className="space-y-1">
          <InfoRow label="No. Invoice" value={header.invoice_number} />
          <InfoRow label="Tanggal" value={header.transaction_date} />
          <div className="flex justify-end items-center gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Status
            </span>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded border ${
                header.status === "Paid"
                  ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                  : "bg-amber-100 text-amber-700 border-amber-200"
              }`}
            >
              {header.status === "Paid" ? "LUNAS" : "BELUM LUNAS"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-end items-center gap-3">
      <span className="text-xs font-bold text-slate-500 uppercase">
        {label}
      </span>
      <span className="font-mono font-bold text-lg text-slate-900">
        {value}
      </span>
    </div>
  );
}

export function InvoiceRecipientSection({
  contacts,
}: {
  contacts: InvoiceHeader["contacts"];
}) {
  return (
    <div className="flex gap-8 mb-8 print:mb-6">
      <div className="flex-1 bg-slate-50/50 rounded-xl p-4 border border-slate-200/50 print:bg-transparent print:border-slate-300 print:p-2 print:border">
        <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">
          Tagihan Kepada:
        </label>
        <p className="text-lg font-bold text-slate-900">
          {contacts?.name || "Pelanggan Umum"}
        </p>
        <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">
          {contacts?.address || "-"}
        </p>
      </div>
    </div>
  );
}

export function InvoiceItemsTable({
  groupedItems,
}: {
  groupedItems: Record<string, InvoiceItem[]>;
}) {
  return (
    <div className="mb-8 min-h-[300px]">
      <table className="w-full text-left border-collapse">
        <thead className="table-header-group">
          <tr className="border-b-2 border-slate-800">
            <th className="py-2 px-2 text-xs font-bold text-slate-700 uppercase w-[40%] bg-slate-50/50 print:bg-transparent">
              Deskripsi Barang
            </th>
            <th className="py-2 px-2 text-center text-xs font-bold text-slate-700 uppercase w-[15%] bg-slate-50/50 print:bg-transparent">
              Qty
            </th>
            <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[20%] bg-slate-50/50 print:bg-transparent">
              Harga (@)
            </th>
            <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[25%] bg-slate-50/50 print:bg-transparent">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(groupedItems)
            .sort(([a], [b]) => {
              const idxA = CATEGORIES.indexOf(a);
              const idxB = CATEGORIES.indexOf(b);
              return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
            })
            .map(([category, categoryItems]) => (
              <Fragment key={category}>
                <tr className="bg-slate-50 print:bg-slate-50/50 border-b border-slate-200">
                  <td
                    colSpan={4}
                    className="py-2 px-2 font-bold text-xs text-slate-500 uppercase tracking-wider"
                  >
                    {category}
                  </td>
                </tr>
                {categoryItems.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 print:border-slate-300 break-inside-avoid hover:bg-slate-50 transition-colors print:hover:bg-transparent"
                  >
                    <td className="py-3 px-2 align-middle">
                      <div className="text-sm font-bold text-slate-900">
                        {item.product_name_snapshot ||
                          item.products?.name ||
                          "Produk Terhapus"}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-center align-middle">
                      <span className="font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <span className="text-xs text-slate-500 ml-1">
                        {item.product_unit_snapshot || item.products?.unit}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-sm text-slate-600 align-middle">
                      {item.price.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3 px-2 text-right text-sm font-bold text-slate-900 align-middle">
                      {item.subtotal.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export function InvoiceTotalSection({ total }: { total: number }) {
  return (
    <div className="flex flex-col md:flex-row justify-end items-start break-inside-avoid">
      <div className="w-full md:w-1/2 lg:w-1/3 border-t-2 border-slate-800 pt-4">
        <div className="flex justify-between items-center pt-4 border-t border-slate-200">
          <span className="text-lg font-bold text-slate-900 uppercase">
            Total Tagihan
          </span>
          <span className="text-2xl font-black text-slate-900">
            Rp {total.toLocaleString("id-ID")}
          </span>
        </div>
      </div>
    </div>
  );
}

export function InvoiceFooterSection() {
  return (
    <div className="mt-16 flex justify-between items-end break-inside-avoid">
      <div className="w-[40%]">
        <p className="text-xs font-bold text-slate-500 uppercase mb-2">
          Catatan:
        </p>
        <div className="text-xs text-slate-500 italic border-l-2 border-slate-200 pl-3">
          Invoice Maksimal diubah H+2 setelah tanggal pengiriman. Total Harga
          yang tercantum di Invoice belum termasuk Biaya Administrasi Bank.
          PELUNASAN MAKSIMAL H+2 SETELAH PENGIRIMAN.
        </div>
      </div>

      <div className="flex gap-12">
        {/* Tanda Tangan Koperasi */}
        <div className="text-center min-w-[150px]">
          <p className="text-xs text-slate-500 mb-16">Hormat Kami,</p>
          <div className="border-b border-slate-800 pb-1">
            <p className="text-sm font-bold text-slate-900"> Koperasi</p>
          </div>
        </div>

        {/* Tanda Tangan Penerima */}
        <div className="text-center min-w-[150px]">
          <p className="text-xs text-slate-500 mb-16">Tanda Terima,</p>
          <div className="border-b border-slate-800 pb-1">
            <p className="text-sm font-bold text-slate-900">Kepala Dapur</p>
          </div>
        </div>
      </div>
    </div>
  );
}
