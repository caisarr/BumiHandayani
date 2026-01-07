"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/axios";
import { useParams, useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  User,
  AlertCircle,
  Box,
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
type Contact = { id: number; name: string; address?: string };
type Issuer = { id: number; name: string; address: string; phone: string };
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
  const invoiceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  // --- STATE ---
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [issuers, setIssuers] = useState<Issuer[]>([]);

  // State Form
  const [invNumber, setInvNumber] = useState("");
  const [invDate, setInvDate] = useState("");
  const [selectedContactId, setSelectedContactId] = useState("");
  const [selectedIssuer, setSelectedIssuer] = useState<Issuer | null>(null);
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
        const [pRes, cRes, invRes, issRes] = await Promise.all([
          api.get("/products?limit=1000"),
          api.get("/contacts"),
          api.get(`/invoices/${invoiceId}/detail`),
          api.get("/issuers"),
        ]);

        setProducts(pRes.data);
        setContacts(cRes.data);
        setIssuers(issRes.data);

        if (!invRes.data || !invRes.data.header)
          throw new Error("Data invoice rusak.");

        const header = invRes.data.header;
        const items = invRes.data.items || [];

        setInvNumber(header.invoice_number || "");
        setInvDate(
          header.transaction_date || new Date().toISOString().split("T")[0]
        );

        // Set Issuer (Fallback ke default jika kosong)
        if (header.issuer_name) {
          // Cari di master issuers jika ada, atau buat dummy object agar tetap tampil
          const found = issRes.data.find(
            (i: Issuer) => i.name === header.issuer_name
          );
          setSelectedIssuer(
            found || {
              id: 0,
              name: header.issuer_name,
              address: header.issuer_address,
              phone: header.issuer_phone,
            }
          );
        } else if (issRes.data.length > 0) {
          setSelectedIssuer(issRes.data[0]);
        }

        // Set Contact
        const cId = header.contact_id ? header.contact_id.toString() : "";
        setSelectedContactId(cId);

        const currentContact = cRes.data.find((c: any) => c.id == cId);
        if (currentContact) {
          setCustName(currentContact.name);
          setCustAddress(currentContact.address || "");
        } else if (header.contacts) {
          setCustName(header.contacts.name);
          setCustAddress(header.contacts.address || "");
        }

        // Mapping Item Lama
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
    (newRows[index] as any)[field] = value;

    if (field === "product_id") {
      const prod = products.find((p) => p.id.toString() === value);
      if (prod) {
        newRows[index].price = prod.price;
        newRows[index].cost = prod.cost_price;
      }
    }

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
    if (rows.length > 1) setRows(rows.filter((_, i) => i !== index));
  };

  const grandTotal = rows.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleUpdate = async () => {
    if (!selectedContactId) return alert("⚠️ Pilih Pelanggan!");
    if (!selectedIssuer) return alert("⚠️ Pilih Penerbit Invoice!");
    if (rows.length === 0 || !rows[0].product_id)
      return alert("⚠️ Item kosong atau belum dipilih!");

    setSaving(true);
    const payload = {
      contact_id: parseInt(selectedContactId),
      invoice_number: invNumber,
      transaction_date: invDate,
      // Data Issuer
      issuer_name: selectedIssuer.name,
      issuer_address: selectedIssuer.address,
      issuer_phone: selectedIssuer.phone,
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

  if (loading) return <div className="p-10 text-center">Memuat Editor...</div>;
  if (errorMsg)
    return <div className="p-10 text-center text-red-500">{errorMsg}</div>;

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 pb-20">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-amber-500 text-white shadow-md border-b border-amber-600">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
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
      </nav>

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
            {/* HEADER KOP (EDITABLE ISSUER) */}
            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-6">
              <div className="w-[55%]">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                  <Box size={10} /> Penerbit Invoice
                </label>
                <select
                  className="text-2xl font-bold text-slate-900 bg-transparent border-b border-dashed border-slate-300 hover:border-amber-500 outline-none w-full cursor-pointer py-1 appearance-none"
                  value={
                    issuers.find((i) => i.name === selectedIssuer?.name)?.id ||
                    ""
                  }
                  onChange={(e) => {
                    const iss = issuers.find(
                      (i) => i.id.toString() === e.target.value
                    );
                    if (iss) setSelectedIssuer(iss);
                  }}
                >
                  {issuers.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-slate-600 whitespace-pre-line mt-2">
                  {selectedIssuer?.address}
                  {selectedIssuer?.phone && `\nTelp: ${selectedIssuer.phone}`}
                </p>
              </div>

              <div className="w-[40%] text-right">
                <h1 className="text-4xl font-black text-slate-200 tracking-[0.2em] mb-4">
                  REVISI
                </h1>
                <div className="flex justify-end items-center gap-3">
                  <span className="text-xs font-bold text-slate-500 uppercase">
                    Tanggal
                  </span>
                  <input
                    type="date"
                    value={invDate}
                    onChange={(e) => setInvDate(e.target.value)}
                    className="text-right font-medium border-b border-slate-300 w-36 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* INFO PELANGGAN */}
            <div className="flex gap-8 mb-8">
              <div className="flex-1 bg-amber-50 rounded-lg p-4 border border-amber-100">
                <label className="text-xs font-bold text-amber-700 uppercase mb-2 block flex items-center gap-2">
                  <User size={12} /> Customer
                </label>
                <select
                  className="w-full mb-2 p-2 text-sm border border-amber-200 rounded bg-white"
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
                  <p className="font-bold text-lg text-slate-800">{custName}</p>
                  <p className="text-sm text-slate-500">{custAddress}</p>
                </div>
              </div>
            </div>

            {/* TABEL INPUT */}
            <div className="mb-8">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-800">
                    <th className="py-2 text-xs font-bold text-slate-700 w-[40%]">
                      Deskripsi Barang
                    </th>
                    <th className="py-2 text-center text-xs font-bold text-slate-700 w-[10%]">
                      Qty
                    </th>
                    <th className="py-2 text-right text-xs font-bold text-slate-700 w-[20%]">
                      Harga (@)
                    </th>
                    <th className="py-2 text-right text-xs font-bold text-slate-700 w-[25%]">
                      Total
                    </th>
                    <th className="w-[5%]"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="py-2">
                        <select
                          className="w-full text-sm p-1.5 border border-slate-200 rounded"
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
                      </td>
                      <td className="py-2 text-center">
                        <input
                          type="number"
                          step="any" // PENTING: Agar bisa input koma (desimal)
                          min="0"
                          placeholder="0"
                          className="w-16 text-center text-sm font-bold border border-slate-200 rounded focus:ring-2 focus:ring-amber-500 outline-none"
                          // UX JURNAL: Jika 0, tampilkan kosong agar bersih & mudah diketik ulang
                          value={row.qty || ""}
                          // UX JURNAL: Auto-select angka saat diklik agar tidak perlu hapus manual
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            updateRow(
                              idx,
                              "qty",
                              parseFloat(e.target.value) || 0 // Jika kosong dianggap 0
                            )
                          }
                        />
                      </td>
                      <td className="py-2 text-right text-sm">
                        {row.price.toLocaleString("id-ID")}
                      </td>
                      <td className="py-2 text-right text-sm font-bold">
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
                className="mt-4 flex items-center gap-2 text-amber-600 text-xs font-bold hover:bg-amber-50 px-3 py-2 rounded border border-dashed border-amber-300 w-full justify-center"
              >
                <Plus size={14} /> TAMBAH BARIS
              </button>
            </div>

            {/* TOTAL */}
            <div className="flex justify-end">
              <div className="w-1/2 border-t-2 border-slate-800 pt-4">
                <div className="flex justify-between items-center pt-2">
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
                Catatan:
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-3 text-sm h-16 resize-none"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
