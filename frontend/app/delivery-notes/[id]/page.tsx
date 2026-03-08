"use client";

import { useState, useEffect, use } from "react";
import { api } from "@/lib/axios";
import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast"; // DITAMBAHKAN

// Tipe Data (Sama persis dengan Invoice, menjamin data sinkron)
type InvoiceDetail = {
  header: {
    id: number;
    invoice_number: string;
    transaction_date: string;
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
    quantity: number;
    products?: { name: string; unit: string };
    product_name_snapshot?: string;
    product_unit_snapshot?: string;
  }[];
};

export default function DeliveryNoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<InvoiceDetail | null>(null);

  useEffect(() => {
    // 1. AUTOMATISASI: Fetch data dari endpoint INVOICE
    // Jadi setiap perubahan di invoice langsung tampil disini tanpa simpan ulang
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/invoices/${id}/detail`);
        setData(res.data);
      } catch (err) {
        alert("Data tidak ditemukan!");
      }
    };
    if (id) fetchInvoice();
  }, [id]);

  // --- IPAD PRINT HANDLER (DITAMBAHKAN) ---
  const handlePrint = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      toast(
        "Membuka mode cetak. Gunakan Share -> Print di Safari jika dialog tidak muncul.",
        { duration: 4000, icon: "🖨️" },
      );
      setTimeout(() => window.print(), 500);
    } else {
      window.print();
    }
  };

  if (!data) return <div className="p-10 text-center">Memuat...</div>;
  const { header, items } = data;

  return (
    <div className="min-h-screen bg-transparent font-sans text-slate-800 print:bg-white print:text-black">
      {/* NAVBAR NAVIGASI */}
      <nav className="print:hidden glass-panel border-b border-slate-200/50 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link
            href="/delivery-notes" // Kembali ke list SURAT JALAN, bukan Invoice
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium"
          >
            <ArrowLeft size={20} /> Kembali ke Riwayat
          </Link>
          <span className="text-slate-300">|</span>
          <h1 className="font-bold text-slate-800">Cetak Surat Jalan</h1>
        </div>
        {/* DIBERIKAN onClick={handlePrint} */}
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-lg font-bold shadow-md transition-all"
        >
          <Printer size={18} /> Print
        </button>
      </nav>

      {/* KERTAS SURAT JALAN */}
      <main className="py-8 px-4 print:p-0 print:m-0">
        <div className="mx-auto glass-panel shadow-xl rounded-3xl overflow-hidden print:shadow-none print:rounded-none max-w-[210mm] min-h-[148mm] relative border border-slate-200 print:border-none">
          <div className="p-8 md:p-10 print:p-0">
            {/* HEADER */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-6">
              <div className="w-[60%]">
                <h2 className="text-2xl font-bold text-slate-900 mb-1">
                  {header.issuer_name || "Lobster Food Supply"}
                </h2>
                <p className="text-sm text-slate-600 whitespace-pre-line">
                  {header.issuer_address ||
                    "Jl. Gudang Sentral No. 88, Jakarta"}
                </p>
              </div>
              <div className="w-[40%] text-right">
                <h1 className="text-3xl font-black text-slate-800 tracking-widest mb-2 border-2 border-slate-800 inline-block px-3 py-1">
                  SURAT JALAN
                </h1>
                <p className="text-sm font-bold text-slate-900">
                  Ref: {header.invoice_number}
                </p>
                <p className="text-sm text-slate-600">
                  Tgl: {header.transaction_date}
                </p>
              </div>
            </div>

            {/* INFO PENGIRIMAN */}
            <div className="flex justify-between gap-8 mb-6 border border-slate-300 p-4 rounded-lg print:border-black">
              <div className="w-1/2">
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                  Kepada Yth:
                </label>
                <p className="text-lg font-bold text-slate-900">
                  {header.contacts?.name}
                </p>
                <p className="text-sm text-slate-700 mt-1">
                  {header.contacts?.address}
                </p>
                <p className="text-sm text-slate-700 mt-1">
                  {header.contacts?.phone}
                </p>
              </div>
              <div className="w-1/2 border-l border-slate-300 pl-4 print:border-black">
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                  Catatan:
                </label>
                <p className="text-sm text-slate-600 italic">
                  Harap barang dicek kembali saat penerimaan. Komplain setelah
                  supir meninggalkan tempat tidak dilayani.
                </p>
              </div>
            </div>

            {/* TABEL BARANG (Tanpa Harga) */}
            <div className="mb-8">
              <table className="w-full text-left border-collapse border border-slate-300 print:border-black">
                <thead className="bg-slate-100 print:bg-slate-200">
                  <tr>
                    <th className="border border-slate-300 print:border-black py-2 px-3 text-center text-xs font-bold uppercase w-[5%]">
                      No
                    </th>
                    <th className="border border-slate-300 print:border-black py-2 px-3 text-xs font-bold uppercase w-[60%]">
                      Nama Barang
                    </th>
                    <th className="border border-slate-300 print:border-black py-2 px-3 text-center text-xs font-bold uppercase w-[20%]">
                      Qty
                    </th>
                    <th className="border border-slate-300 print:border-black py-2 px-3 text-center text-xs font-bold uppercase w-[15%]">
                      Satuan
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx} className="print:break-inside-avoid">
                      <td className="border border-slate-300 print:border-black py-2 px-3 text-center text-sm">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 print:border-black py-2 px-3 text-sm font-bold">
                        {item.product_name_snapshot || item.products?.name}
                      </td>
                      <td className="border border-slate-300 print:border-black py-2 px-3 text-center text-lg font-bold">
                        {item.quantity}
                      </td>
                      <td className="border border-slate-300 print:border-black py-2 px-3 text-center text-sm">
                        {item.product_unit_snapshot || item.products?.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* TANDA TANGAN */}
            <div className="flex justify-between mt-12 print:mt-16 break-inside-avoid">
              <div className="text-center w-[30%]">
                <p className="text-xs font-bold mb-16">Penerima</p>
                <div className="border-b border-black w-3/4 mx-auto"></div>
              </div>
              <div className="text-center w-[30%]">
                <p className="text-xs font-bold mb-16">Pengirim / Supir</p>
                <div className="border-b border-black w-3/4 mx-auto"></div>
              </div>
              <div className="text-center w-[30%]">
                <p className="text-xs font-bold mb-16">Hormat Kami</p>
                <div className="border-b border-black w-3/4 mx-auto"></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* STYLE CETAK */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 5mm;
          }
          body {
            -webkit-print-color-adjust: exact;
          }
          nav {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
