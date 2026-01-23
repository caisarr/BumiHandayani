"use client";

import { useState, useEffect, use, Fragment } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Printer, Pencil } from "lucide-react"; // Import Pencil
import Link from "next/link";
import { useRouter } from "next/navigation";

const CATEGORIES = [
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

// Tipe Data
type InvoiceDetail = {
  header: {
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
  items: {
    id: number;
    quantity: number;
    price: number;
    subtotal: number;
    products?: { name: string; unit: string; category?: string };
    product_name_snapshot?: string;
    product_unit_snapshot?: string;
  }[];
};

export default function InvoiceViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/invoices/${id}/detail`);
        setData(res.data);
      } catch (err) {
        alert("Invoice tidak ditemukan!");
        router.push("/transactions");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchInvoice();
  }, [id, router]);

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100 text-slate-500 font-bold">
        Memuat Invoice...
      </div>
    );

  if (!data) return null;

  const { header, items } = data;

  // Group items by category
  const groupedItems = items.reduce(
    (acc, item) => {
      const category = item.products?.category || "LAINNYA";
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, typeof items>,
  );

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 print:bg-white print:text-black">
      {/* NAVBAR */}
      <nav className="print:hidden bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition"
          >
            <ArrowLeft size={20} /> Kembali
          </button>
          <span className="text-slate-300">|</span>
          <h1 className="font-bold text-slate-800 hidden md:block">
            Detail Transaksi #{header.invoice_number}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* TOMBOL EDIT / REVISI LANGSUNG DARI SINI */}
          <Link
            href={`/invoices/edit/${id}`}
            className="flex items-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-700 px-4 py-2 rounded-lg font-bold transition-all"
          >
            <Pencil size={18} />{" "}
            <span className="hidden md:inline">Revisi Invoice</span>
          </Link>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-bold shadow-md transition-all hover:shadow-lg"
          >
            <Printer size={18} />{" "}
            <span className="hidden md:inline">Cetak Invoice</span>
          </button>
        </div>
      </nav>

      {/* KERTAS INVOICE */}
      <main className="py-8 px-4 print:p-0 print:m-0">
        <div className="mx-auto bg-white shadow-xl rounded-xl overflow-hidden print:shadow-none print:rounded-none max-w-[210mm] min-h-[297mm] relative">
          <div className="p-8 md:p-12 print:p-0">
            {/* HEADER KOP DINAMIS */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-6">
              <div className="w-[55%]">
                <h2 className="text-2xl font-bold text-slate-900 mb-1">
                  {header.issuer_name || "Lobster Food Supply"}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {header.issuer_address ||
                    "Jl. Gudang Sentral No. 88, Jakarta"}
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
                  <div className="flex justify-end items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      No. Invoice
                    </span>
                    <span className="font-mono font-bold text-lg text-slate-900">
                      {header.invoice_number}
                    </span>
                  </div>
                  <div className="flex justify-end items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      Tanggal
                    </span>
                    <span className="font-medium text-slate-900">
                      {header.transaction_date}
                    </span>
                  </div>
                  <div className="flex justify-end items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      Status
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded border ${
                        header.status === "Paid"
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-red-100 text-red-700 border-red-200"
                      }`}
                    >
                      {header.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* INFO PELANGGAN */}
            <div className="flex gap-8 mb-8 print:mb-6">
              <div className="flex-1 bg-slate-50 rounded-lg p-4 border border-slate-100 print:bg-transparent print:border-slate-300 print:p-2 print:border">
                <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">
                  Tagihan Kepada:
                </label>
                <p className="text-lg font-bold text-slate-900">
                  {header.contacts?.name || "Pelanggan Umum"}
                </p>
                <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">
                  {header.contacts?.address || "-"}
                </p>
              </div>
            </div>

            {/* TABEL BARANG */}
            <div className="mb-8 min-h-[300px]">
              <table className="w-full text-left border-collapse">
                <thead className="table-header-group">
                  <tr className="border-b-2 border-slate-800">
                    <th className="py-2 px-2 text-xs font-bold text-slate-700 uppercase w-[40%] bg-slate-50 print:bg-transparent">
                      Deskripsi Barang
                    </th>
                    <th className="py-2 px-2 text-center text-xs font-bold text-slate-700 uppercase w-[15%] bg-slate-50 print:bg-transparent">
                      Qty
                    </th>
                    <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[20%] bg-slate-50 print:bg-transparent">
                      Harga (@)
                    </th>
                    <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[25%] bg-slate-50 print:bg-transparent">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(groupedItems)
                    .sort(([a], [b]) => {
                      const idxA = CATEGORIES.indexOf(a);
                      const idxB = CATEGORIES.indexOf(b);
                      return (
                        (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB)
                      );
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
                            className="border-b border-slate-100 print:border-slate-300 break-inside-avoid"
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
                                {item.product_unit_snapshot ||
                                  item.products?.unit}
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

            {/* TOTAL */}
            <div className="flex flex-col md:flex-row justify-end items-start break-inside-avoid">
              <div className="w-full md:w-1/2 lg:w-1/3 border-t-2 border-slate-800 pt-4">
                <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                  <span className="text-lg font-bold text-slate-900 uppercase">
                    Total Tagihan
                  </span>
                  <span className="text-2xl font-black text-slate-900">
                    Rp {header.total_amount.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className="mt-16 flex justify-between items-end break-inside-avoid">
              <div className="w-[40%]">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Catatan:
                </p>
                <div className="text-xs text-slate-500 italic border-l-2 border-slate-200 pl-3">
                  Invoice Maksimal diubah H+2 setelah tanggal pengiriman Total
                  Harga Yang tercantum di Invoice belum termasuk Biaya
                  Administrasi Bank. PELUNASAN MAKSIMAL H+2 SETELAH PENGIRIMAN
                </div>
              </div>

              {/* TANDA TANGAN */}
              <div className="flex gap-12">
                {/* Tanda Tangan Koperasi */}
                <div className="text-center min-w-[150px]">
                  <p className="text-xs text-slate-500 mb-16">Hormat Kami,</p>
                  <div className="border-b border-slate-800 pb-1">
                    <p className="text-sm font-bold text-slate-900">Koperasi</p>
                  </div>
                </div>

                {/* Tanda Tangan Penerima */}
                <div className="text-center min-w-[150px]">
                  <p className="text-xs text-slate-500 mb-16">Tanda Terima,</p>
                  <div className="border-b border-slate-800 pb-1">
                    <p className="text-sm font-bold text-slate-900">
                      Kepala Dapur
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* CSS PRINT */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: white;
          }
          nav {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
