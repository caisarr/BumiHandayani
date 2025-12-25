"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { useParams, useRouter } from "next/navigation";
import { Plus, Trash2, Save, ArrowLeft, User, AlertCircle } from "lucide-react";

// --- TIPE DATA ---
type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
  cost_price: number;
};
type Contact = { id: number; name: string; address?: string };
type Row = {
  product_id: string;
  qty: number;
  price: number;
  cost: number;
  subtotal: number;
};

export default function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  // Pastikan invoiceId diambil dengan aman (bisa string atau array)
  const invoiceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  // --- STATE ---
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // State Form
  const [storeName, setStoreName] = useState("Lobster Food Supply");
  const [storeAddress, setStoreAddress] = useState(
    "Jl. Gudang Sentral No. 88, Jakarta\nTelp: 0812-3456-7890"
  );

  const [invNumber, setInvNumber] = useState("");
  const [invDate, setInvDate] = useState("");
  const [selectedContactId, setSelectedContactId] = useState("");
  const [custName, setCustName] = useState("");
  const [custAddress, setCustAddress] = useState("");

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(
    "Barang yang sudah dibeli tidak dapat ditukar. Ini adalah revisi faktur."
  );

  // --- LOAD DATA ---
  useEffect(() => {
    if (!invoiceId) return;

    const initData = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        // Ambil Data Master & Detail Invoice
        const [pRes, cRes, invRes] = await Promise.all([
          api.get("/products?limit=1000"), // Naikkan limit agar produk lama terbaca
          api.get("/contacts"),
          api.get(`/invoices/${invoiceId}/detail`),
        ]);

        setProducts(pRes.data);
        setContacts(cRes.data);

        // Validasi response invoice
        if (!invRes.data || !invRes.data.header) {
          throw new Error("Data invoice tidak lengkap/rusak.");
        }

        const header = invRes.data.header;
        const items = invRes.data.items || [];

        // Populate Header
        setInvNumber(header.invoice_number || "");
        setInvDate(
          header.transaction_date || new Date().toISOString().split("T")[0]
        );

        // Handle Contact ID dengan aman (cek null/undefined)
        const cId = header.contact_id ? header.contact_id.toString() : "";
        setSelectedContactId(cId);

        // Set Nama Customer Awal
        const currentContact = cRes.data.find((c: any) => c.id == cId);
        if (currentContact) {
          setCustName(currentContact.name);
          setCustAddress(currentContact.address || "");
        } else if (header.contacts) {
          // Fallback jika tidak ada di list contacts tapi ada di join header
          setCustName(header.contacts.name);
          setCustAddress(header.contacts.address || "");
        }

        // Mapping Item Lama dengan aman
        const formattedRows = items.map((item: any) => ({
          product_id: item.product_id ? item.product_id.toString() : "",
          qty: parseFloat(item.quantity) || 0,
          price: parseFloat(item.price) || 0,
          cost: 0,
          subtotal:
            (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0),
        }));

        if (formattedRows.length === 0) {
          formattedRows.push({
            product_id: "",
            qty: 1,
            price: 0,
            cost: 0,
            subtotal: 0,
          });
        }

        setRows(formattedRows);
      } catch (err: any) {
        console.error("Error loading invoice:", err);
        setErrorMsg(
          err.response?.data?.detail || err.message || "Gagal memuat data."
        );
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [invoiceId]);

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
    // Type-safe update
    (newRows[index] as any)[field] = value;

    if (field === "product_id") {
      const prod = products.find((p) => p.id.toString() === value);
      if (prod) {
        newRows[index].price = prod.price;
        newRows[index].cost = prod.cost_price;
      }
    }

    // Hitung ulang subtotal
    const qty = parseFloat(newRows[index].qty.toString()) || 0;
    const price = parseFloat(newRows[index].price.toString()) || 0;
    newRows[index].subtotal = qty * price;

    setRows(newRows);
  };

  const addRow = () =>
    setRows([
      ...rows,
      { product_id: "", qty: 1, price: 0, cost: 0, subtotal: 0 },
    ]);

  const removeRow = (index: number) => {
    if (rows.length > 1) {
      setRows(rows.filter((_, i) => i !== index));
    }
  };

  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleUpdate = async () => {
    if (!selectedContactId) return alert("⚠️ Pilih Pelanggan!");
    if (rows.length === 0 || !rows[0].product_id)
      return alert("⚠️ Item kosong atau belum dipilih!");

    setSaving(true);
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
      await api.put(`/invoices/${invoiceId}`, payload);
      alert("✅ Revisi Berhasil Disimpan!");
      router.push("/transactions");
    } catch (error: any) {
      alert(`❌ Error: ${error.response?.data?.detail || "Gagal update"}`);
    } finally {
      setSaving(false);
    }
  };

  // --- RENDER LOADING / ERROR ---
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-500">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-8 bg-amber-400 rounded-full mb-2"></div>
          Memuat Data Invoice...
        </div>
      </div>
    );

  if (errorMsg)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-4">
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Gagal Memuat
          </h2>
          <p className="text-slate-600 mb-6">{errorMsg}</p>
          <button
            onClick={() => router.push("/transactions")}
            className="bg-slate-800 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-700"
          >
            Kembali ke Transaksi
          </button>
        </div>
      </div>
    );

  // --- RENDER FORM ---
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 pb-20">
      {/* NAVBAR EDITOR */}
      <nav className="sticky top-0 z-50 bg-amber-500 text-white shadow-md border-b border-amber-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-lg font-bold leading-none">
                  MODE EDIT INVOICE
                </h1>
                <p className="text-xs opacity-90 mt-0.5">
                  Sedang merevisi: {invNumber}
                </p>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* CANVAS KERJA */}
      <main className="py-8 px-4">
        <div className="mx-auto bg-white shadow-xl rounded-xl overflow-hidden max-w-[210mm]">
          {/* Toolbar */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider bg-amber-100 px-2 py-1 rounded">
              REVISI TRANSAKSI
            </span>
            <button
              onClick={handleUpdate}
              disabled={saving}
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg text-sm font-bold shadow transition disabled:opacity-50"
            >
              <Save size={18} /> {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>

          <div className="p-10">
            {/* HEADER KOP */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-6">
              <div className="w-[55%]">
                <h2 className="text-2xl font-bold text-slate-900">
                  {storeName}
                </h2>
                <p className="text-sm text-slate-600 whitespace-pre-line">
                  {storeAddress}
                </p>
              </div>
              <div className="w-[40%] text-right">
                <h1 className="text-4xl font-black text-slate-200 tracking-[0.2em] mb-4">
                  REVISI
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
                      className="text-right font-medium border-b border-slate-300 focus:border-amber-500 outline-none w-36 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* INFO PELANGGAN */}
            <div className="flex gap-8 mb-8">
              <div className="flex-1 bg-amber-50 rounded-lg p-4 border border-amber-100">
                <label className="text-xs font-bold text-amber-700 uppercase mb-2 block flex items-center gap-2">
                  <User size={12} /> Customer (Database)
                </label>
                <select
                  className="w-full mb-2 p-2 text-sm border border-amber-200 rounded bg-white focus:ring-2 focus:ring-amber-500 outline-none"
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
                <div className="pl-1">
                  <p className="font-bold text-lg text-slate-800">
                    {custName || "Nama Pelanggan"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {custAddress || "Alamat..."}
                  </p>
                </div>
              </div>
            </div>

            {/* TABEL INPUT */}
            <div className="mb-8">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-800">
                    <th className="py-2 px-2 text-xs font-bold text-slate-700 uppercase w-[40%] bg-slate-50">
                      Deskripsi Barang
                    </th>
                    <th className="py-2 px-2 text-center text-xs font-bold text-slate-700 uppercase w-[10%] bg-slate-50">
                      Qty
                    </th>
                    <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[20%] bg-slate-50">
                      Harga (@)
                    </th>
                    <th className="py-2 px-2 text-right text-xs font-bold text-slate-700 uppercase w-[25%] bg-slate-50">
                      Total
                    </th>
                    <th className="w-[5%] bg-slate-50"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="py-2 px-2">
                        <select
                          className="w-full text-sm p-1.5 border border-slate-200 rounded focus:ring-amber-500 outline-none"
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
                        {/* Fallback jika produk ID tidak ditemukan di list (misal limit) */}
                        {!products.find(
                          (p) => p.id.toString() === row.product_id
                        ) &&
                          row.product_id && (
                            <div className="text-xs text-red-500 mt-1">
                              Produk ID: {row.product_id} (Data Master
                              Hilang/Limit)
                            </div>
                          )}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <input
                          type="number"
                          className="w-16 text-center text-sm font-bold bg-white border border-slate-200 rounded focus:border-amber-500 outline-none"
                          value={row.qty}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "qty",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td className="py-2 px-2 text-right text-sm">
                        {row.price.toLocaleString("id-ID")}
                      </td>
                      <td className="py-2 px-2 text-right text-sm font-bold text-slate-900">
                        {row.subtotal.toLocaleString("id-ID")}
                      </td>
                      <td className="text-center">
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
                className="mt-4 flex items-center gap-2 text-amber-600 text-xs font-bold hover:bg-amber-50 px-3 py-2 rounded transition border border-dashed border-amber-300 w-full justify-center"
              >
                <Plus size={14} /> TAMBAH BARIS
              </button>
            </div>

            {/* TOTAL */}
            <div className="flex justify-end">
              <div className="w-1/2 border-t-2 border-slate-800 pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-600">
                    Subtotal
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    Rp {grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-lg font-bold text-slate-900 uppercase">
                    Total Revisi
                  </span>
                  <span className="text-xl font-black text-slate-900">
                    Rp {grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            {/* NOTES */}
            <div className="mt-8">
              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">
                Catatan Revisi:
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-3 text-sm text-slate-600 resize-none h-16 focus:ring-amber-500 outline-none"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
