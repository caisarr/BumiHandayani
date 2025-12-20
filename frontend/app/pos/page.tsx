"use client";
import { useState, useEffect } from "react";
import axios from "axios";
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
} from "lucide-react";

// Tipe Data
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
  // State Data Master
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // State Invoice
  const [storeName, setStoreName] = useState("Lobster Food Supply");
  const [storeAddress, setStoreAddress] = useState(
    "Jl. Gudang Sentral No. 88, Jakarta\nSupplier Bahan Pokok & Sayur Segar"
  );

  // Default nomor loading dulu...
  const [invNumber, setInvNumber] = useState("Loading...");
  const [invDate, setInvDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Info Pelanggan
  const [selectedContactId, setSelectedContactId] = useState("");
  const [custName, setCustName] = useState("");
  const [custAddress, setCustAddress] = useState("");

  const [rows, setRows] = useState<Row[]>([
    { product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState(
    "Barang yang sudah dibeli tidak dapat ditukar, kecuali busuk/rusak saat penerimaan."
  );

  // --- 1. AMBIL DATA (PRODUCTS, CONTACTS, & NOMOR OTOMATIS) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Panggil 3 Endpoint sekaligus
        const pRes = await axios.get("http://localhost:8000/products");
        const cRes = await axios.get("http://localhost:8000/contacts");
        const nRes = await axios.get(
          "http://localhost:8000/invoices/next-number"
        ); // <-- INI YANG TADI KURANG

        setProducts(pRes.data);
        setContacts(cRes.data);
        setInvNumber(nRes.data.next_number); // <-- Set Nomor Otomatis (misal: INV/2025/005)
      } catch (err) {
        console.error("Gagal konek backend:", err);
        setInvNumber("INV/MANUAL"); // Fallback jika error
      }
    };
    fetchData();
  }, []);

  // --- 2. HANDLERS ---
  const handleContactChange = (id: string) => {
    setSelectedContactId(id);
    const contact = contacts.find((c) => c.id.toString() === id);
    if (contact) {
      setCustName(contact.name);
      setCustAddress(contact.address || "Alamat belum diisi");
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

  const addRow = () =>
    setRows([
      ...rows,
      { product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 },
    ]);
  const removeRow = (index: number) =>
    setRows(rows.filter((_, i) => i !== index));
  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleSubmit = async () => {
    if (!selectedContactId)
      return alert("Pilih Dapur/Mitra dulu dari database!");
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
      await axios.post("http://localhost:8000/invoices", payload);
      alert("✅ Surat Jalan / Invoice Berhasil Disimpan!");

      // Refresh Nomor Otomatis setelah simpan (biar jadi urutan berikutnya)
      const nRes = await axios.get(
        "http://localhost:8000/invoices/next-number"
      );
      setInvNumber(nRes.data.next_number);

      // Reset Form
      setRows([{ product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 }]);
    } catch (error) {
      alert("❌ Gagal menyimpan. Mungkin nomor invoice kembar? Coba refresh.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 print:bg-white print:p-0">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <LayoutDashboard size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                  Lobster Food
                </h1>
                <p className="text-xs text-gray-500 font-medium">
                  Distribution System
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/products"
                className="nav-item text-green-700 bg-green-50 hover:bg-green-100 border-green-200"
              >
                <Package size={16} />{" "}
                <span className="hidden sm:inline">Stok Gudang</span>
              </Link>
              <Link
                href="/purchases"
                className="nav-item text-purple-700 bg-purple-50 hover:bg-purple-100 border-purple-200"
              >
                <ShoppingCart size={16} />{" "}
                <span className="hidden sm:inline">Restock</span>
              </Link>
              <Link
                href="/general-journal"
                className="nav-item text-orange-700 bg-orange-50 hover:bg-orange-100 border-orange-200"
              >
                <Plus size={16} />{" "}
                <span className="hidden sm:inline">Jurnal</span>
              </Link>
              <Link
                href="/reports"
                className="nav-item text-blue-700 bg-blue-50 hover:bg-blue-100 border-blue-200"
              >
                <FileText size={16} />{" "}
                <span className="hidden sm:inline">Laporan</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* KONTEN */}
      <main className="max-w-5xl mx-auto py-8 px-4 sm:px-6 print:py-0 print:px-0">
        <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100 print:shadow-none print:border-none print:rounded-none">
          {/* Toolbar */}
          <div className="bg-gray-50/50 border-b px-6 py-3 flex justify-between items-center print:hidden">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Input Pengiriman Barang
            </span>
            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-action bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Save size={16} /> {loading ? "Menyimpan..." : "Simpan Data"}
              </button>
              <button
                onClick={() => window.print()}
                className="btn-action bg-gray-800 hover:bg-gray-900 text-white"
              >
                <Printer size={16} /> Cetak Surat Jalan
              </button>
            </div>
          </div>

          {/* Kertas Invoice */}
          <div className="p-10 print:p-0">
            {/* KOP */}
            <div className="flex justify-between items-start mb-8 border-b border-gray-100 pb-6">
              <div className="w-1/2">
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="text-2xl font-bold text-gray-900 w-full mb-1 bg-transparent border-none focus:ring-0 p-0"
                />
                <textarea
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  className="w-full text-sm text-gray-500 bg-transparent border-none focus:ring-0 p-0 resize-none h-16 leading-relaxed"
                />
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-black text-gray-200 tracking-widest uppercase mb-1">
                  INVOICE
                </h2>
                <div className="flex items-center justify-end gap-2">
                  <span className="text-xs font-bold text-gray-400 uppercase">
                    No:
                  </span>
                  {/* Input Nomor Invoice (Otomatis terisi dari Backend) */}
                  <input
                    type="text"
                    value={invNumber}
                    onChange={(e) => setInvNumber(e.target.value)}
                    className="text-right font-bold w-32 bg-transparent border-b border-dashed border-gray-300 focus:border-blue-500 outline-none text-sm text-gray-700"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 mt-1">
                  <span className="text-xs font-bold text-gray-400 uppercase">
                    Tgl:
                  </span>
                  <input
                    type="date"
                    value={invDate}
                    onChange={(e) => setInvDate(e.target.value)}
                    className="text-right w-32 bg-transparent border-b border-dashed border-gray-300 focus:border-blue-500 outline-none text-sm text-gray-700"
                  />
                </div>
              </div>
            </div>

            {/* INFO MITRA */}
            <div className="mb-8 p-6 bg-blue-50/50 rounded-lg border border-blue-50 print:bg-transparent print:p-0 print:border-none">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-1/2">
                  <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-3">
                    Kepada Yth (Dapur / Mitra):
                  </h3>
                  <select
                    className="w-full mb-3 p-2 text-sm border border-blue-200 rounded-md bg-white focus:ring-2 focus:ring-blue-500 outline-none print:hidden"
                    value={selectedContactId}
                    onChange={(e) => handleContactChange(e.target.value)}
                  >
                    <option value="">-- Pilih Mitra Database --</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    className="block w-full font-bold text-lg text-gray-800 bg-transparent border-b border-dashed border-gray-300 mb-1 focus:border-blue-500 outline-none"
                    placeholder="Nama Dapur / Restoran"
                  />
                  <textarea
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                    className="block w-full text-sm text-gray-600 bg-transparent border-b border-dashed border-gray-300 resize-none h-12 focus:border-blue-500 outline-none leading-relaxed"
                    placeholder="Alamat Pengiriman"
                  />
                </div>
              </div>
            </div>

            {/* TABEL */}
            <table className="w-full mb-8">
              <thead>
                <tr className="border-b-2 border-gray-800">
                  <th className="py-3 text-left text-xs font-bold text-gray-800 uppercase">
                    Bahan / Produk
                  </th>
                  <th className="py-3 text-center text-xs font-bold text-gray-800 uppercase w-24">
                    Qty
                  </th>
                  <th className="py-3 text-right text-xs font-bold text-gray-800 uppercase w-32">
                    Harga
                  </th>
                  <th className="py-3 text-right text-xs font-bold text-gray-800 uppercase w-32">
                    Total
                  </th>
                  <th className="py-3 w-8 print:hidden"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row, idx) => (
                  <tr key={idx} className="group">
                    <td className="py-3">
                      <div className="print:hidden">
                        <select
                          className="w-full border-gray-200 rounded text-sm focus:ring-blue-500"
                          value={row.product_id}
                          onChange={(e) =>
                            updateRow(idx, "product_id", e.target.value)
                          }
                        >
                          <option value="">Pilih Bahan...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.unit})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="hidden print:block text-sm text-gray-800 font-semibold">
                        {products.find(
                          (p) => p.id.toString() === row.product_id
                        )?.name || "-"}
                        <span className="text-gray-500 font-normal ml-1">
                          (
                          {products.find(
                            (p) => p.id.toString() === row.product_id
                          )?.unit || ""}
                          )
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-center">
                      <input
                        type="number"
                        step="0.01"
                        className="w-full text-center bg-transparent border-none focus:ring-0 text-sm font-bold"
                        value={row.qty}
                        onChange={(e) =>
                          updateRow(idx, "qty", parseFloat(e.target.value) || 0)
                        }
                      />
                      <span className="hidden print:inline text-xs text-gray-500 ml-1">
                        {
                          products.find(
                            (p) => p.id.toString() === row.product_id
                          )?.unit
                        }
                      </span>
                    </td>
                    <td className="py-3 text-right text-sm text-gray-600">
                      Rp {row.price.toLocaleString()}
                    </td>
                    <td className="py-3 text-right font-bold text-sm text-gray-900">
                      Rp {row.subtotal.toLocaleString()}
                    </td>
                    <td className="py-3 text-center print:hidden">
                      <button
                        onClick={() => removeRow(idx)}
                        className="text-gray-300 hover:text-red-500 transition"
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
              className="mb-10 flex items-center gap-2 text-blue-600 text-xs font-bold hover:bg-blue-50 px-3 py-2 rounded transition print:hidden"
            >
              <Plus size={14} /> TAMBAH BARIS
            </button>

            <div className="flex justify-end border-t border-gray-200 pt-6">
              <div className="w-64">
                <div className="flex justify-between pt-4 border-t border-gray-200">
                  <span className="text-lg font-bold text-blue-900">
                    Total Tagihan
                  </span>
                  <span className="text-lg font-bold text-blue-900">
                    Rp {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-12 flex justify-between items-end">
              <div className="w-1/2">
                <label className="text-xs font-bold text-gray-400 uppercase block mb-2">
                  Catatan / Pesan:
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-sm text-gray-500 bg-gray-50 p-3 rounded-lg border-none resize-none h-20 print:bg-transparent print:p-0"
                />
              </div>
              <div className="text-center print:block hidden px-8">
                <p className="text-xs text-gray-400 mb-16">Penerima,</p>
                <p className="text-sm font-bold text-gray-800 border-t border-gray-400 pt-2 px-6">
                  ( ........................... )
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .nav-item {
          @apply flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold border transition-all duration-200;
        }
        .btn-action {
          @apply flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0;
        }
      `}</style>
    </div>
  );
}
