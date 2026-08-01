"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { useRole } from "@/lib/useRole";
import { FileText, Download, Loader2, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  InvoiceHeaderSection,
  InvoiceRecipientSection,
  InvoiceItemsTable,
  InvoiceTotalSection,
  InvoiceFooterSection
} from "@/components/InvoiceTemplate";

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

type Invoice = {
  id: number;
  invoice_number: string;
  transaction_date: string;
  total_amount: number;
  status: string;
  contact_id: number;
};

export default function DapurRiwayatPage() {
  const router = useRouter();
  const { role, picContactId, picContactName, loading: roleLoading } = useRole();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [hiddenInvoice, setHiddenInvoice] = useState<any>(null);

  // Proteksi: hanya pic_dapur yang boleh akses
  useEffect(() => {
    if (!roleLoading && role !== "pic_dapur") {
      router.replace("/");
    }
  }, [role, roleLoading, router]);

  // Fetch invoices milik dapur yang sedang login
  useEffect(() => {
    if (!picContactId) return;
    const fetchInvoices = async () => {
      try {
        const res = await api.get("/invoices");
        const allInvoices: Invoice[] = res.data || [];
        // Filter hanya invoice milik dapur ini
        const myInvoices = allInvoices.filter(
          (inv) => inv.contact_id === picContactId
        );
        // Sort terbaru dulu
        myInvoices.sort(
          (a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime()
        );
        setInvoices(myInvoices);
      } catch {
        toast.error("Gagal memuat riwayat tagihan");
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, [picContactId]);

  // Download PDF invoice menggunakan print frontend langsung
  const handleDownload = async (invoice: Invoice) => {
    setDownloadingId(invoice.id);
    try {
      const { supabase } = await import("@/lib/supabase");
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      
      const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/invoices/${invoice.id}/detail`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Gagal load detail invoice");
      
      const invoiceData = await res.json();
      setHiddenInvoice(invoiceData);
      
      // Tunggu DOM update dan font rendering
      await new Promise(r => setTimeout(r, 600));

      const pages = document.querySelectorAll("#hidden-invoice-template .invoice-page");
      if (!pages || pages.length === 0) throw new Error("Template tidak ditemukan di DOM");

      const htmlToImage = await import("html-to-image");
      const { jsPDF } = await import("jspdf");

      const customerName = invoiceData.header.contacts?.name || "PELANGGAN";
      const txDate = new Date(invoiceData.header.transaction_date);
      const tanggal = txDate.getDate();
      const bulan = txDate.toLocaleDateString("id-ID", { month: "long" });
      const filename = `INV ${customerName} ${tanggal} ${bulan}`.toUpperCase() + ".pdf";
      
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight(); 

      for (let i = 0; i < pages.length; i++) {
        const pageEl = pages[i] as HTMLElement;
        const imgData = await htmlToImage.toJpeg(pageEl, { 
          quality: 0.85,
          pixelRatio: 1.5,
          backgroundColor: '#ffffff'
        });

        const imgProps = pdf.getImageProperties(imgData);
        let renderHeight = (imgProps.height * pdfWidth) / imgProps.width;
        let renderWidth = pdfWidth;
        let xOffset = 0;

        if (renderHeight > pageHeight) {
          const scale = pageHeight / renderHeight;
          renderHeight = pageHeight;
          renderWidth = pdfWidth * scale;
          xOffset = (pdfWidth - renderWidth) / 2;
        }
        
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', xOffset, 0, renderWidth, renderHeight);
      }
      
      pdf.save(filename);
      toast.success("Invoice berhasil diunduh!");
    } catch (e: any) { 
      console.error("PDF Error:", e);
      toast.error(`Gagal mengunduh invoice: ${e.message || e}`); 
    } finally {
      setDownloadingId(null);
      setHiddenInvoice(null);
    }
  };

  if (roleLoading || (role === "pic_dapur" && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  const totalUnpaid = invoices
    .filter((i) => i.status === "Unpaid")
    .reduce((sum, i) => sum + (i.total_amount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* HEADER */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <FileText size={24} className="text-indigo-600" />
            Riwayat Tagihan
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {picContactName || "Dapur Anda"}
          </p>
        </div>

        {/* RINGKASAN */}
        {totalUnpaid > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center shrink-0">
              <Clock size={24} className="text-amber-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                Total Tagihan Belum Lunas
              </p>
              <p className="text-2xl font-black text-amber-700">
                {formatRupiah(totalUnpaid)}
              </p>
            </div>
          </div>
        )}

        {/* TABEL */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-600">
              {invoices.length} tagihan ditemukan
            </p>
          </div>

          {invoices.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Belum ada tagihan untuk dapur Anda.
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-5 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-sm">
                      {formatDate(inv.transaction_date)}
                    </p>
                    <p className="text-xl font-black text-slate-900 mt-1">
                      {formatRupiah(inv.total_amount || 0)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {/* Status badge */}
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                        inv.status === "Paid"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {inv.status === "Paid" ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle size={12} /> Lunas
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> Belum Lunas
                        </span>
                      )}
                    </span>

                    {/* Download button */}
                    <button
                      onClick={() => handleDownload(inv)}
                      disabled={downloadingId === inv.id}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-200 disabled:opacity-60 active:scale-95"
                    >
                      {downloadingId === inv.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Download size={14} />
                      )}
                      PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hidden element for PDF generation (Multi-page DOM chunking) */}
      {hiddenInvoice && (
        <div id="hidden-invoice-template" style={{ position: "absolute", left: "-9999px", top: 0 }}>
          {(() => {
            const ITEMS_PER_PAGE = 10;
            const items = hiddenInvoice.items || [];
            const chunks = [];
            
            for (let i = 0; i < items.length; i += ITEMS_PER_PAGE) {
              chunks.push(items.slice(i, i + ITEMS_PER_PAGE));
            }
            if (chunks.length === 0) chunks.push([]);

            return chunks.map((chunk: any, index: number) => {
              const isFirstPage = index === 0;
              const isLastPage = index === chunks.length - 1;
              
              // Group items for this specific page
              const groupedItems = chunk.reduce((acc: any, item: any) => {
                const cat = item.products?.category || "LAINNYA";
                if (!acc[cat]) acc[cat] = [];
                acc[cat].push(item);
                return acc;
              }, {});

              return (
                <div
                  key={index}
                  className="invoice-page w-[210mm] min-h-[297mm] bg-white text-black p-10 font-sans relative"
                >
                  {isFirstPage && (
                    <>
                      <InvoiceHeaderSection header={hiddenInvoice.header} />
                      <InvoiceRecipientSection contacts={hiddenInvoice.header.contacts} />
                    </>
                  )}
                  
                  <InvoiceItemsTable groupedItems={groupedItems} />
                  
                  {isLastPage && (
                    <>
                      <InvoiceTotalSection total={hiddenInvoice.header.total_amount} />
                      <InvoiceFooterSection />
                    </>
                  )}

                  {chunks.length > 1 && (
                    <div className="absolute bottom-6 right-10 text-xs font-bold text-slate-400">
                      Halaman {index + 1} dari {chunks.length}
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>
      )}
    </div>
  );
}
