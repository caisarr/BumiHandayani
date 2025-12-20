"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Save,
  FileText,
  ShoppingCart,
  Printer,
  LayoutDashboard,
  Package,
  User,
  ArrowLeft,
  Home,
} from "lucide-react";

// --- TIPE DATA ---
type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
  cost_price: number;
};
type Contact = { id: number; name: string; address?: string; phone?: string };
type Row = {
  product_id: string;
  qty: number;
  price: number;
  cost: number;
  subtotal: number;
};

export default function InvoicePage() {
  // --- STATE ---
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Informasi Toko (Sender)
  const [storeName, setStoreName] = useState("Lobster Food Supply");
  const [storeAddress, setStoreAddress] = useState(
    "Jl. Gudang Sentral No. 88, Jakarta\nTelp: 0812-3456-7890\nSupplier Bahan Pokok & Sayur Segar"
  );

  // Informasi Invoice
  const [invNumber, setInvNumber] = useState("Loading...");
  const [invDate, setInvDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Informasi Pelanggan (Receiver)
  const [selectedContactId, setSelectedContactId] = useState("");
  const [custName, setCustName] = useState("");
  const [custAddress, setCustAddress] = useState("");

  // Data Transaksi
  const [rows, setRows] = useState<Row[]>([
    { product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState(
    "Barang yang sudah dibeli tidak dapat ditukar, kecuali rusak saat penerimaan. Harap simpan bukti ini."
  );

  // --- USE EFFECT (LOAD DATA) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, cRes, nRes] = await Promise.all([
          api.get("/products"),
          api.get("/contacts"),
          api.get("/invoices/next-number"),
        ]);
        setProducts(pRes.data);
        setContacts(cRes.data);
        setInvNumber(nRes.data.next_number);
      } catch (err) {
        console.error("Gagal konek backend:", err);
        setInvNumber("OFFLINE");
      }
    };
    fetchData();
  }, []);

  // --- HANDLERS ---
  const handleContactChange = (id: string) => {
    setSelectedContactId(id);
    const contact = contacts.find((c) => c.id.toString() === id);
    if (contact) {
      setCustName(contact.name);
      setCustAddress(contact.address || "");
    } else {
      setCustName("");
      setCustAddress("");
    }
  };

  const updateRow = (index: number, field: keyof Row, value: any) => {
    const newRows = [...rows];
    // @ts-ignore
    newRows[index][field] = value;

    if (field === "product_id") {
      const prod = products.find((p) => p.id.toString() === value);
      if (prod) {
        newRows[index].price = prod.price;
        newRows[index].cost = prod.cost_price;
      }
    }
    newRows[index].subtotal = newRows[index].qty * newRows[index].price;
    setRows(newRows);
  };

  const addRow = () => {
    setRows([
      ...rows,
      { product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 },
    ]);
  };

  const removeRow = (index: number) => {
    if (rows.length > 1) {
      setRows(rows.filter((_, i) => i !== index));
    }
  };

  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleSubmit = async () => {
    if (!selectedContactId) return alert("⚠️ Pilih Pelanggan terlebih dahulu!");
    if (rows.length === 0 || !rows[0].product_id)
      return alert("⚠️ Belum ada barang yang dipilih.");

    setLoading(true);
    const payload = {
      contact_id: parseInt(selectedContactId),
      invoice_number: invNumber,
      transaction_date: invDate,
      items: rows.map((r) => ({
        product_id: parseInt(r.product_id),
        quantity: r.qty,
        price: r.price,
        cost: r.cost,
      })),
    };

    try {
      await api.post("/invoices", payload);
      alert("✅ Transaksi Berhasil Disimpan!");

      // Reset & Refresh
      const nRes = await api.get("/invoices/next-number");
      setInvNumber(nRes.data.next_number);
      setRows([{ product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 }]);
    } catch (error: any) {
      const msg = error.response?.data?.detail || "Terjadi kesalahan.";
      alert(`❌ Gagal: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 print:bg-white print:text-black">
      {/* ================= NAVBAR (HIDDEN ON PRINT) ================= */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
                title="Kembali ke Dashboard"
              >
                <ArrowLeft size={24} />
              </Link>
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg text-white">
                  <LayoutDashboard size={20} />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900 leading-none">
                    Lobster POS
                  </h1>
                  <p className="text-xs text-slate-500 font-medium">
                    Distribution System
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 md:gap-3">
              <Link href="/" className="nav-btn group hidden md:flex">
                <Home
                  size={18}
                  className="text-slate-500 group-hover:text-slate-800"
                />
                <span>Home</span>
              </Link>
              <div className="h-6 w-px bg-slate-200 hidden md:block mx-1"></div>
              <Link href="/products" className="nav-btn">
                <Package size={18} />{" "}
                <span className="hidden sm:inline">Stok</span>
              </Link>
              <Link href="/purchases" className="nav-btn">
                <ShoppingCart size={18} />{" "}
                <span className="hidden sm:inline">Belanja</span>
              </Link>
              <Link href="/transactions" className="nav-btn">
                <FileText size={18} />{" "}
                <span className="hidden sm:inline">Riwayat</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ================= MAIN CONTENT ================= */}
      <main className="py-8 px-4 print:p-0 print:m-0">
        {/* CONTAINER KERTAS A4 */}
        <div className="mx-auto bg-white shadow-xl rounded-xl overflow-hidden print:shadow-none print:rounded-none print:w-full max-w-[210mm] print:max-w-none">
          {/* TOOLBAR (HIDDEN ON PRINT) */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center print:hidden">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">
              Form Invoice
            </span>
            <div className="flex gap-3">
              <button onClick={() => window.print()} className="btn-secondary">
                <Printer size={18} /> Cetak / PDF
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary"
              >
                <Save size={18} />{" "}
                {loading ? "Menyimpan..." : "Simpan Transaksi"}
              </button>
            </div>
          </div>

          {/* === AREA PRINT === */}
          <div className="p-8 md:p-12 print:p-0" id="invoice-area">
            {/* HEADER INVOICE */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-6">
              {/* Kiri: Info Toko */}
              <div className="w-[55%]">
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="text-2xl font-bold text-slate-900 w-full mb-1 bg-transparent border-none p-0 focus:ring-0 placeholder-slate-300 print:text-black"
                  placeholder="Nama Toko"
                />
                <textarea
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  className="w-full text-sm text-slate-600 bg-transparent border-none p-0 resize-none h-24 leading-relaxed focus:ring-0 print:text-black"
                  placeholder="Alamat Toko..."
                />
              </div>

              {/* Kanan: Judul & Meta */}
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
                      {invNumber}
                    </span>
                  </div>
                  <div className="flex justify-end items-center gap-3">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      Tanggal
                    </span>
                    <input
                      type="date"
                      value={invDate}
                      onChange={(e) => setInvDate(e.target.value)}
                      className="text-right font-medium bg-transparent border-b border-slate-300 focus:border-blue-500 outline-none w-32 text-sm print:border-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* INFO PENERIMA (GRID) */}
            <div className="flex gap-8 mb-8 print:mb-6">
              <div className="flex-1 bg-slate-50 rounded-lg p-4 border border-slate-100 print:bg-transparent print:border-slate-300 print:p-2 print:border">
                <label className="text-xs font-bold text-slate-400 uppercase mb-2 block flex items-center gap-2">
                  <User size={12} /> Tagihan Kepada:
                </label>

                {/* Select untuk Layar */}
                <select
                  className="w-full mb-2 p-2 text-sm border border-slate-200 rounded bg-white print:hidden focus:ring-2 focus:ring-blue-500"
                  value={selectedContactId}
                  onChange={(e) => handleContactChange(e.target.value)}
                >
                  <option value="">-- Pilih Pelanggan --</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Input Teks untuk Tampilan Print */}
                <input
                  type="text"
                  value={custName}
                  readOnly
                  className="block w-full font-bold text-lg text-slate-800 bg-transparent border-none p-0 focus:ring-0 placeholder-slate-300 print:text-black"
                  placeholder="Nama Pelanggan"
                />
                <textarea
                  value={custAddress}
                  readOnly
                  className="block w-full text-sm text-slate-600 bg-transparent border-none p-0 resize-none h-16 leading-relaxed focus:ring-0 mt-1 print:text-black"
                  placeholder="Alamat pelanggan..."
                />
              </div>
            </div>

            {/* TABEL ITEM (Fixed Hydration Error) */}
            <div className="mb-8">
              <table className="w-full text-left border-collapse">
                <thead className="table-header-group">
                  <tr className="border-b-2 border-slate-800">
                    <th className="py-2 px-2 text-xs font-bold text-slate-700 uppercase w-[40%] bg-slate-50 print:bg-transparent print:text-black">
                      Deskripsi Barang
                    </th>
                    <th className="py-2 px-2 text-center text-xs font-bold text-slate-700 uppercase w-[10%] bg-slate-50 print:bg-transparent print:text-black">
                      Qty
                    </th>
                    <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[20%] bg-slate-50 print:bg-transparent print:text-black">
                      Harga (@)
                    </th>
                    <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[25%] bg-slate-50 print:bg-transparent print:text-black">
                      Total
                    </th>
                    <th className="w-[5%] print:hidden bg-slate-50"></th>
                  </tr>
                </thead>
                <tbody className="align-top">
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-100 print:border-slate-300 break-inside-avoid"
                    >
                      <td className="py-2 px-2 align-middle">
                        <div className="print:hidden">
                          <select
                            className="w-full text-sm p-1.5 border border-slate-200 rounded focus:ring-blue-500"
                            value={row.product_id}
                            onChange={(e) =>
                              updateRow(idx, "product_id", e.target.value)
                            }
                          >
                            <option value="">Cari Produk...</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="hidden print:block text-sm font-bold text-black">
                          {products.find(
                            (p) => p.id.toString() === row.product_id
                          )?.name || "-"}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center align-middle">
                        <input
                          type="number"
                          className="w-16 text-center text-sm font-bold bg-transparent border-slate-200 rounded print:border-none print:p-0"
                          value={row.qty}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "qty",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                        <span className="text-xs text-slate-400 ml-1 print:text-black">
                          {
                            products.find(
                              (p) => p.id.toString() === row.product_id
                            )?.unit
                          }
                        </span>
                      </td>
                      <td className="py-2 px-2 text-right text-sm align-middle">
                        {row.price.toLocaleString("id-ID")}
                      </td>
                      <td className="py-2 px-2 text-right text-sm font-bold text-slate-900 align-middle">
                        {row.subtotal.toLocaleString("id-ID")}
                      </td>
                      <td className="text-center print:hidden align-middle">
                        <button
                          onClick={() => removeRow(idx)}
                          className="text-slate-300 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                onClick={addRow}
                className="mt-4 flex items-center gap-2 text-blue-600 text-xs font-bold hover:bg-blue-50 px-3 py-2 rounded transition print:hidden"
              >
                <Plus size={14} /> TAMBAH BARIS
              </button>
            </div>

            {/* TOTAL & SUMMARY */}
            <div className="flex flex-col md:flex-row justify-end items-start break-inside-avoid page-break-inside-avoid">
              <div className="w-full md:w-1/2 lg:w-1/3 border-t-2 border-slate-800 pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-600">
                    Subtotal
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    Rp {grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-medium text-slate-600">
                    Pajak / Potongan
                  </span>
                  <span className="text-sm font-bold text-slate-800">-</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-lg font-bold text-slate-900 uppercase">
                    Total Tagihan
                  </span>
                  <span className="text-xl font-black text-slate-900">
                    Rp {grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            {/* FOOTER & SIGNATURE */}
            <div className="mt-12 flex justify-between items-end break-inside-avoid page-break-inside-avoid">
              <div className="w-[60%]">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Catatan:
                </p>
                <div className="border border-slate-200 rounded p-3 bg-slate-50 print:bg-transparent print:border-slate-400 print:text-sm">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-transparent border-none p-0 text-sm text-slate-600 resize-none h-16 focus:ring-0 leading-relaxed italic print:text-black"
                  />
                </div>
              </div>

              <div className="text-center min-w-[150px]">
                <p className="text-xs text-slate-500 mb-16">Hormat Kami,</p>
                <div className="border-b border-slate-800 pb-1">
                  <p className="text-sm font-bold text-slate-900">
                    Admin Gudang
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- GLOBAL STYLES KHUSUS PRINT --- */}
      <style jsx global>{`
        .nav-btn {
          @apply flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900;
        }
        .btn-primary {
          @apply flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-200 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed;
        }
        .btn-secondary {
          @apply flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5;
        }

        /* PRINT SPECIFIC CSS */
        @media print {
          @page {
            size: A4;
            margin: 10mm 15mm 15mm 15mm; /* Top Right Bottom Left */
          }

          body {
            background-color: white;
            color: black;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          /* Hilangkan elemen yang tidak perlu */
          nav,
          .btn-primary,
          .btn-secondary,
          button {
            display: none !important;
          }

          /* Pastikan tabel header berulang */
          thead {
            display: table-header-group;
          }

          /* Pastikan baris tidak terpotong */
          tr,
          td,
          th {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          /* Container Max Width reset */
          .max-w-7xl,
          .max-w-5xl,
          .container {
            max-width: none !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }

          /* Reset Background Inputs */
          input,
          textarea,
          select {
            background: transparent !important;
            border: none !important;
            resize: none !important;
          }

          /* Garis Pembatas Lebih Jelas di Print */
          .border-slate-800 {
            border-color: #000 !important;
          }
        }
      `}</style>
    </div>
  );
}
