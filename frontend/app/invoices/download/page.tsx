"use client";
import { useState, useEffect, useMemo } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Loader2,
  Search,
  CheckSquare,
  Square,
  FileText,
  Filter,
  Calendar,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  InvoiceHeaderSection,
  InvoiceRecipientSection,
  InvoiceItemsTable,
  InvoiceTotalSection,
  InvoiceFooterSection
} from "@/components/InvoiceTemplate";

interface Invoice {
  id: number;
  invoice_number: string;
  transaction_date: string;
  due_date?: string;
  total_amount: number;
  status: string;
  contacts?: { name: string };
}

const formatRupiah = (v: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(v);

const toLocal = (d: Date) => {
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().split("T")[0];
};

export default function InvoiceDownloadPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [hiddenInvoice, setHiddenInvoice] = useState<any>(null);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setDate(1); return toLocal(d);
  });
  const [endDate, setEndDate] = useState(toLocal(new Date()));
  const [filterDapur, setFilterDapur] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const res = await api.get("/invoices", {
          params: { limit: 2000, start_date: startDate, end_date: endDate },
        });
        setInvoices(res.data || []);
      } catch { toast.error("Gagal memuat data invoice"); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [startDate, endDate]);

  // Unique dapur list
  const dapurList = useMemo(() => {
    const names = new Set(invoices.map((i) => i.contacts?.name || "").filter(Boolean));
    return Array.from(names).sort();
  }, [invoices]);

  // Filtered list
  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const q = search.toLowerCase();
      const matchSearch = !q ||
        inv.invoice_number.toLowerCase().includes(q) ||
        (inv.contacts?.name || "").toLowerCase().includes(q);
      const matchDapur = !filterDapur || inv.contacts?.name === filterDapur;
      const matchStatus = !filterStatus || inv.status === filterStatus;
      return matchSearch && matchDapur && matchStatus;
    });
  }, [invoices, search, filterDapur, filterStatus]);

  // Selection helpers
  const toggleOne = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((i) => i.id)));
    }
  };
  const isAllSelected = filtered.length > 0 && selected.size === filtered.length;

  const downloadSingle = async (id: number) => {
    try {
      const { supabase } = await import("@/lib/supabase");
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      
      const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/invoices/${id}/detail`, {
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
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm

      // Loop melalui setiap halaman yang sudah dipecah secara rapi oleh React
      for (let i = 0; i < pages.length; i++) {
        const pageEl = pages[i] as HTMLElement;
        
        // Konversi 1 halaman utuh ke JPEG
        const imgData = await htmlToImage.toJpeg(pageEl, { 
          quality: 0.85,
          pixelRatio: 1.5,
          backgroundColor: '#ffffff'
        });

        const imgProps = pdf.getImageProperties(imgData);
        let renderHeight = (imgProps.height * pdfWidth) / imgProps.width;
        let renderWidth = pdfWidth;
        let xOffset = 0;

        // Auto-Scale jika konten memanjang (overflow) lebih dari 1 halaman A4
        if (renderHeight > pageHeight) {
          const scale = pageHeight / renderHeight;
          renderHeight = pageHeight;
          renderWidth = pdfWidth * scale;
          xOffset = (pdfWidth - renderWidth) / 2; // Center secara horizontal
        }
        
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', xOffset, 0, renderWidth, renderHeight);
      }
      
      pdf.save(filename);
      
    } catch (e: any) { 
      console.error("PDF Error:", e);
      toast.error(`Gagal: ${e.message || e}`); 
      throw e;
    }
  };

  const downloadBulk = async () => {
    if (selected.size === 0) { toast.error("Pilih minimal 1 invoice"); return; }
    setDownloading(true);
    const toastId = toast.loading(`Mendownload ${selected.size} PDF...`);
    try {
      const ids = Array.from(selected);
      for (const id of ids) {
        await downloadSingle(id);
        await new Promise((r) => setTimeout(r, 1000));
      }
      toast.success(`${selected.size} invoice berhasil didownload`, { id: toastId });
    } catch (e: any) {
      toast.error(`Gagal bulk: ${e.message || e}`, { id: toastId });
    } finally { 
      setDownloading(false); 
      setHiddenInvoice(null);
    }
  };

  const selectedTotal = filtered
    .filter((i) => selected.has(i.id))
    .reduce((sum, i) => sum + (i.total_amount || 0), 0);

  // Toggle status Lunas / Belum Lunas
  const toggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "Paid" ? "Unpaid" : "Paid";
    setUpdatingStatus(id);
    try {
      await api.put(`/invoices/${id}/status`, { status: newStatus });
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, status: newStatus } : inv))
      );
      toast.success(`Status diubah menjadi ${newStatus === "Paid" ? "Lunas" : "Belum Lunas"}`);
    } catch {
      toast.error("Gagal mengubah status");
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Bulk update status
  const bulkUpdateStatus = async (newStatus: string) => {
    if (selected.size === 0) { toast.error("Pilih minimal 1 invoice"); return; }
    const label = newStatus === "Paid" ? "Lunas" : "Belum Lunas";
    if (!confirm(`Ubah status ${selected.size} invoice menjadi ${label}?`)) return;
    const toastId = toast.loading(`Mengubah ${selected.size} invoice...`);
    try {
      const ids = Array.from(selected);
      for (const id of ids) {
        await api.put(`/invoices/${id}/status`, { status: newStatus });
      }
      setInvoices((prev) =>
        prev.map((inv) => (selected.has(inv.id) ? { ...inv, status: newStatus } : inv))
      );
      toast.success(`${selected.size} invoice berhasil diubah ke ${label}`, { id: toastId });
    } catch {
      toast.error("Gagal mengubah status", { id: toastId });
    }
  };

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/" className="glass-panel border border-slate-200 p-2.5 rounded-xl hover:text-slate-800 transition shadow-sm">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileText size={22} className="text-blue-500" /> Download Invoice
            </h1>
            <p className="text-slate-500 text-sm">Pilih dan download invoice dalam format PDF</p>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel rounded-2xl border border-slate-200 bg-white shadow-sm p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter size={14} className="text-slate-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Filter</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nomor invoice atau dapur..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>
            {/* Start Date */}
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>
            {/* End Date */}
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>
            {/* Dapur Filter */}
            <select
              value={filterDapur}
              onChange={(e) => setFilterDapur(e.target.value)}
              className="px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-blue-300 outline-none transition"
            >
              <option value="">Semua Dapur</option>
              {dapurList.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          {/* Status pills */}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-slate-400">Status:</span>
            {["", "Unpaid", "Paid"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`text-xs font-bold px-3 py-1.5 rounded-full border transition ${
                  filterStatus === s
                    ? s === "Paid"
                      ? "bg-emerald-500 text-white border-emerald-500"
                      : s === "Unpaid"
                      ? "bg-amber-500 text-white border-amber-500"
                      : "bg-slate-700 text-white border-slate-700"
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
                }`}
              >
                {s === "" ? "Semua" : s === "Paid" ? "Lunas" : "Belum Lunas"}
              </button>
            ))}
          </div>
        </div>

        {/* Action Bar */}
        <div className="glass-panel rounded-2xl border border-slate-200 bg-white shadow-sm p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={toggleAll} className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600 transition">
              {isAllSelected
                ? <CheckSquare size={18} className="text-blue-500" />
                : <Square size={18} className="text-slate-300" />}
              {isAllSelected ? "Batalkan Semua" : "Pilih Semua"}
            </button>
            <span className="text-slate-300">|</span>
            <span className="text-sm text-slate-500">
              <strong className="text-blue-600">{selected.size}</strong> dari {filtered.length} dipilih
            </span>
            {selected.size > 0 && (
              <>
                <span className="text-slate-300">|</span>
                <span className="text-sm text-slate-500">
                  Total: <strong className="text-slate-800">{formatRupiah(selectedTotal)}</strong>
                </span>
                <button onClick={() => setSelected(new Set())} className="text-xs text-rose-500 hover:text-rose-700 ml-1">
                  <X size={14} />
                </button>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={downloadBulk}
              disabled={selected.size === 0 || downloading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition shadow-sm disabled:cursor-not-allowed"
            >
              {downloading
                ? <Loader2 size={16} className="animate-spin" />
                : <Download size={16} />}
              {downloading ? "Memproses..." : `Download ${selected.size} PDF`}
            </button>
            {selected.size > 0 && (
              <>
                <button
                  onClick={() => bulkUpdateStatus("Paid")}
                  className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition shadow-sm"
                >
                  ✓ Tandai Lunas
                </button>
                <button
                  onClick={() => bulkUpdateStatus("Unpaid")}
                  className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition shadow-sm"
                >
                  ✕ Tandai Belum
                </button>
              </>
            )}
          </div>
        </div>

        {/* Invoice List */}
        {loading ? (
          <div className="flex justify-center p-16"><Loader2 className="animate-spin text-slate-300" size={32} /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">Tidak ada invoice ditemukan untuk filter ini.</div>
        ) : (
          <div className="glass-panel rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Table header */}
            <div className="hidden md:grid grid-cols-[48px_1fr_1fr_120px_140px_80px_60px] gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <div></div>
              <div>No. Invoice</div>
              <div>Dapur</div>
              <div className="text-right">Total</div>
              <div className="text-center">Tanggal</div>
              <div className="text-center">Status</div>
              <div></div>
            </div>
            {/* Rows */}
            <div className="divide-y divide-slate-100 max-h-[60vh] overflow-y-auto">
              {filtered.map((inv) => {
                const isChecked = selected.has(inv.id);
                return (
                  <div
                    key={inv.id}
                    onClick={() => toggleOne(inv.id)}
                    className={`grid grid-cols-1 md:grid-cols-[48px_1fr_1fr_120px_140px_80px_60px] gap-2 px-4 py-3 cursor-pointer transition-all ${
                      isChecked ? "bg-blue-50/70 border-l-4 border-l-blue-500" : "hover:bg-slate-50/60 border-l-4 border-l-transparent"
                    }`}
                  >
                    {/* Checkbox */}
                    <div className="flex items-center justify-center">
                      {isChecked
                        ? <CheckSquare size={18} className="text-blue-500" />
                        : <Square size={18} className="text-slate-300" />}
                    </div>
                    {/* Invoice number */}
                    <div className="flex items-center">
                      <span className="font-bold text-slate-800 text-sm">{inv.invoice_number}</span>
                    </div>
                    {/* Dapur */}
                    <div className="flex items-center">
                      <span className="text-sm text-slate-600">{inv.contacts?.name || "-"}</span>
                    </div>
                    {/* Total */}
                    <div className="flex items-center justify-end">
                      <span className="font-bold text-sm text-slate-800">{formatRupiah(inv.total_amount)}</span>
                    </div>
                    {/* Date */}
                    <div className="flex items-center justify-center">
                      <span className="text-xs text-slate-500">
                        {new Date(inv.transaction_date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    {/* Status - Clickable Toggle */}
                    <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => toggleStatus(inv.id, inv.status)}
                        disabled={updatingStatus === inv.id}
                        className={`text-xs font-bold px-3 py-1 rounded-full transition-all hover:scale-105 active:scale-95 cursor-pointer border ${
                          inv.status === "Paid"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200"
                            : "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200"
                        } ${updatingStatus === inv.id ? "opacity-50" : ""}`}
                        title={`Klik untuk ubah ke ${inv.status === "Paid" ? "Belum Lunas" : "Lunas"}`}
                      >
                        {updatingStatus === inv.id
                          ? "..."
                          : inv.status === "Paid" ? "✓ Lunas" : "Belum"}
                      </button>
                    </div>
                    {/* Single download */}
                    <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => downloadSingle(inv.id)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Download PDF"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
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

            return chunks.map((chunk, index) => {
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
