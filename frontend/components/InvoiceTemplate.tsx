"use client";
import { Fragment } from "react";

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

export function InvoiceHeaderSection({ header }: { header: any }) {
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

export function InvoiceRecipientSection({ contacts }: { contacts: any }) {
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

export function InvoiceItemsTable({ groupedItems }: { groupedItems: Record<string, any[]> }) {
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
                {categoryItems.map((item: any) => (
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
                      {Number(item.price).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3 px-2 text-right text-sm font-bold text-slate-900 align-middle">
                      {Number(item.subtotal).toLocaleString("id-ID")}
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
            Rp {Number(total).toLocaleString("id-ID")}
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
